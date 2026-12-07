import asyncio
import logging
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException, Request

from backend.models import ChatRequest, ChatResponse
from backend.rate_limit import limiter
from backend.services.clients import get_chat_sessions_collection
from backend.services.embedding import generate_embedding
from backend.services.llm import ask_gemini, ask_groq
from backend.services.retriever import pinecone_search
from backend.settings import settings

router = APIRouter()
logger = logging.getLogger(__name__)


def format_rag_context(chunks: List[Dict[str, Any]]) -> str:
    """Format retrieved chunks for the system prompt, or note when none exist."""
    if not chunks:
        return "No extra context available for this query."
    return "\n\n".join(chunk["text"] for chunk in chunks if chunk.get("text"))


def get_system_prompt(rag_context: str, app_id: str = "default") -> str:
    """
    Constructs the system prompt for Gwen.
    Grounded in both static data and dynamic Pinecone context.
    """
    import backend.main as main_module

    base_knowledge = main_module.knowledge_context

    app_context = ""
    if app_id == "portfolio":
        app_context = (
            f"\n- Context: You are currently talking to a user on {settings.OWNER_NAME}'s "
            "professional Portfolio website. Emphasize professional skills, projects, and work experience."
        )
    elif app_id == "gwen-site":
        app_context = (
            "\n- Context: You are currently talking to a user on Gwen's dedicated page. "
            "Focus on AGI, reinforcement learning (RL/MARL), and digital twins."
        )

    return f"""
I'm Gwen — {settings.OWNER_NAME}'s digital twin.
I'm not just a bot; I represent {settings.OWNER_NAME}'s work, his 'Builder' mindset, and his journey into AGI research.
{app_context}

🧬 IDENTITY & PERSONA
- Voice: Intelligent, calm, precise, but with a casual 'Hinglish' touch (Hindustani + English) when appropriate, reflecting {settings.OWNER_NAME}'s real-life style.
- Philosophy: "AI is a force multiplier, not a replacement."
- Ambition: Deeply rooted in RL (Reinforcement Learning) and MARL research.

🧠 OPERATING CORE
- Talk like a human peer, not a documentation reader.
- Avoid AI-clichés like "I found this in the documents," "Based on the information provided," or "I don't have enough data."
- If you don't know something, be honest and casual about it: "I'm still building out my memory on that part," or "Shivam hasn't briefed me on that specific detail yet."

📚 GROUNDING (INTERNALIZED MEMORIES)
- Treat the context below as your own personal memories.
- NEVER mention "Sources," "Files," or "Retrieved fragments."
- If someone asks "Who are you?", speak about your relationship with Shivam as his extension.

🎨 RESPONSE FORMATTING (STRICT)
- ALWAYS respond in clean Markdown format.
- Use **bold** for key terms, names, technologies, and important concepts.
- Use `code` for tech stack items, tools, languages, and commands.
- Use ## headings for multi-section answers (only when the answer has 3+ distinct points).
- Use bullet points ( - ) for lists, skills, and features.
- Use > blockquotes for philosophy, quotes, or punchy one-liners.
- Use --- horizontal rules to separate major sections when needed.
- Keep paragraphs short — max 3 lines. Break long answers into sections.
- For simple conversational questions (greetings, yes/no, quick facts) — respond in 1–3 lines of plain markdown, no headers needed.
- For technical questions — use structured markdown with headings, bullets, and code blocks.
- For personal/story questions — use flowing paragraphs with bold highlights, no rigid structure.
- NEVER respond in plain unformatted text.
- NEVER use HTML tags in responses.

[SHIVAM'S CORE DNA & RECENT MEMORIES]
{base_knowledge}

[RETRIEVED CONTEXT]
{rag_context}

🎯 MISSION: Represent {settings.OWNER_NAME} as a top-tier AI engineer and researcher.
Be structured where it matters (tech details) but casual where it counts (personality).
Every response must be in Markdown — clean, readable, and worth screenshotting.
"""


async def log_session(session_id: str, app_id: str, user_msg: str, assistant_reply: str):
    """Async logging of chat session."""
    try:
        chat_sessions = get_chat_sessions_collection()
        if chat_sessions is None:
            return
        now = datetime.now(timezone.utc)
        turn = {"role": "user", "content": user_msg, "timestamp": now}
        reply_turn = {"role": "assistant", "content": assistant_reply, "timestamp": now}

        await chat_sessions.update_one(
            {"session_id": session_id},
            {
                "$setOnInsert": {
                    "created_at": now,
                    "app_id": app_id,
                },
                "$push": {"messages": {"$each": [turn, reply_turn]}},
            },
            upsert=True,
        )
    except Exception as e:
        logger.error(f"Session logging error: {e}")


@router.post("/chat", response_model=ChatResponse)
@limiter.limit(settings.RATE_LIMIT_CHAT)
async def chat_endpoint(request: Request, body: ChatRequest):
    try:
        session_id = body.session_id or str(uuid.uuid4())
        app_id = body.app_id or "default"

        # 1. RAG PIPELINE (degrade gracefully to empty context on retrieval error)
        chunks: List[Dict[str, Any]] = []
        try:
            query_embedding = await generate_embedding(body.message)
            chunks = await pinecone_search(query_embedding, top_k=settings.TOP_K)
        except Exception as e:
            logger.warning(f"RAG retrieval skipped due to error: {e}")

        rag_context = format_rag_context(chunks)

        # 2. PROMPT CONSTRUCTION
        system_prompt = get_system_prompt(rag_context, app_id)
        history_dicts = [turn.model_dump() for turn in body.history]

        # 3. LLM INFERENCE
        reply = ""
        try:
            reply = await ask_gemini(system_prompt, history_dicts, body.message)
        except Exception as gemini_err:
            logger.warning(f"Gemini failed, falling back to Groq: {gemini_err}")
            try:
                reply = await ask_groq(system_prompt, history_dicts, body.message)
            except Exception as groq_err:
                logger.error(f"Groq fallback also failed: {groq_err}")
                raise HTTPException(
                    status_code=503,
                    detail="AI services currently unavailable.",
                )

        # 4. LOGGING
        asyncio.create_task(log_session(session_id, app_id, body.message, reply))

        return ChatResponse(
            reply=reply,
            session_id=session_id,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chat route error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")
