import asyncio
import logging
from typing import List

from backend.services.clients import get_gemini_client, get_groq_client
from backend.settings import settings

logger = logging.getLogger(__name__)

REWRITE_PROMPT = """Rewrite the user's latest message into a standalone search query using the conversation history.
Rules:
- Resolve pronouns ("it", "that one", "his", "they") using the recent turns.
- Keep it concise (under 20 words).
- If the message is already standalone, return it unchanged.
- Return ONLY the rewritten query text, nothing else.

Recent conversation:
{history_text}

Latest user message: {message}

Standalone query:"""


async def rewrite_query(message: str, history: List[dict]) -> str:
    """
    Rewrite a follow-up user message into a standalone query using recent history.
    Returns the original message if history is empty, rewriting is disabled, or LLM fails.
    """
    if not settings.QUERY_REWRITE_ENABLED or not history:
        return message

    recent = history[-6:]
    history_lines = [
        f"{turn.get('role', 'user')}: {str(turn.get('content', ''))[:300]}"
        for turn in recent
    ]
    prompt = REWRITE_PROMPT.format(
        history_text="\n".join(history_lines),
        message=message,
    )

    gemini_client = get_gemini_client()
    if gemini_client is not None:
        try:
            resp = await asyncio.wait_for(
                gemini_client.aio.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=prompt,
                    config={"temperature": 0.0, "max_output_tokens": 64},
                ),
                timeout=settings.QUERY_REWRITE_TIMEOUT_SECONDS,
            )
            rewritten = (resp.text or "").strip().strip('"').strip("'")
            if rewritten:
                return rewritten
        except Exception as e:
            logger.warning(f"Query rewrite (Gemini) failed, trying fallback: {e}")

    groq_client = get_groq_client()
    if groq_client is not None:
        try:
            resp = await asyncio.wait_for(
                groq_client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.0,
                    max_tokens=64,
                ),
                timeout=settings.QUERY_REWRITE_TIMEOUT_SECONDS,
            )
            rewritten = (resp.choices[0].message.content or "").strip().strip('"').strip("'")
            if rewritten:
                return rewritten
        except Exception as e:
            logger.warning(f"Query rewrite (Groq) failed: {e}")

    return message
