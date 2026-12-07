import asyncio
import json
import logging
import re

from fastapi import APIRouter, Request
from pydantic import BaseModel, Field

from backend.rate_limit import limiter
from backend.services.clients import get_gemini_client, get_groq_client
from backend.settings import settings

router = APIRouter()
logger = logging.getLogger(__name__)


class SuggestionRequest(BaseModel):
    last_user_message: str = Field(..., max_length=2000)
    last_assistant_reply: str = Field(..., max_length=4000)


SUGGESTION_PROMPT = """
You are Gwen, a personal AI for Shivam Prasad.

You just gave this response to the user:
"{assistant_reply}"

Look at the KEY TOPICS, NAMES, and CONCEPTS you mentioned in that response.
Generate exactly 3 follow-up questions that dig deeper into those specific things.

Rules:
- Questions must come DIRECTLY from topics YOU mentioned in the reply
- If you mentioned "TriviLabs" → ask about it
- If you mentioned "RL and Multi-Agent Systems" → ask about it
- If you mentioned "Anthropic, OpenAI, DeepMind" → ask about it
- If you mentioned "BTech-to-PhD" → ask about it
- Each question under 7 words
- Sound like a curious person reading YOUR reply and wanting to know more
- No markdown, no numbering
- Return ONLY a valid JSON array of exactly 3 strings
- BE VARIED AND SURPRISING. Don't always ask the same basic questions.

Now generate 3 questions based on YOUR reply above.
Return ONLY the JSON array.
"""


def extract_json_array(text: str):
    """Robustly extract a JSON array from a string potentially containing other text."""
    try:
        match = re.search(r"\[.*\]", text, re.DOTALL)
        if match:
            return json.loads(match.group(0))
        return json.loads(text)
    except (json.JSONDecodeError, ValueError, TypeError):
        return None


@router.post("/suggestions")
@limiter.limit(settings.RATE_LIMIT_SUGGESTIONS)
async def get_suggestions(request: Request, body: SuggestionRequest):
    try:
        prompt = SUGGESTION_PROMPT.format(
            assistant_reply=body.last_assistant_reply[:2000]
        )

        # 1. Primary: Gemini
        gemini_client = get_gemini_client()
        if gemini_client is not None:
            try:
                response = await asyncio.wait_for(
                    gemini_client.aio.models.generate_content(
                        model=settings.GEMINI_MODEL,
                        contents=prompt,
                        config={"temperature": 0.8},
                    ),
                    timeout=settings.LLM_TIMEOUT_SECONDS,
                )
                suggestions = extract_json_array((response.text or "").strip())
                if isinstance(suggestions, list) and len(suggestions) == 3:
                    return {"suggestions": suggestions[:3]}
            except Exception as e:
                logger.warning(f"Suggestions Gemini error: {e}")

        # 2. Fallback: Groq
        groq_client = get_groq_client()
        if groq_client is not None:
            try:
                response = await asyncio.wait_for(
                    groq_client.chat.completions.create(
                        model=settings.GROQ_MODEL,
                        messages=[{"role": "user", "content": prompt}],
                        max_tokens=150,
                        temperature=0.8,
                    ),
                    timeout=settings.LLM_TIMEOUT_SECONDS,
                )
                content = response.choices[0].message.content or ""
                suggestions = extract_json_array(content.strip())
                if isinstance(suggestions, list) and len(suggestions) == 3:
                    return {"suggestions": suggestions[:3]}
            except Exception as e:
                logger.warning(f"Suggestions Groq error: {e}")

        return {"suggestions": []}

    except Exception as e:
        logger.error(f"Suggestions general error: {e}")
        return {"suggestions": []}
