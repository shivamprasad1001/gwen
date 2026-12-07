import asyncio
import logging
from typing import List

from backend.services.clients import get_gemini_client, get_groq_client
from backend.settings import settings

logger = logging.getLogger(__name__)


async def ask_gemini(system_prompt: str, history: List[dict], message: str) -> str:
    """Primary LLM handler using Google GenAI async client."""
    client = get_gemini_client()
    if client is None:
        raise RuntimeError("Gemini client is not initialized; check GEMINI_API_KEY.")

    try:
        contents = []
        for msg in history:
            role = "user" if msg["role"] == "user" else "model"
            contents.append({
                "role": role,
                "parts": [{"text": msg["content"]}],
            })

        contents.append({
            "role": "user",
            "parts": [{"text": message}],
        })

        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=contents,
                config={"system_instruction": system_prompt},
            ),
            timeout=settings.LLM_TIMEOUT_SECONDS,
        )
        return response.text or ""
    except asyncio.TimeoutError:
        logger.warning(f"Gemini request timed out after {settings.LLM_TIMEOUT_SECONDS}s")
        raise
    except Exception as e:
        logger.warning(f"Gemini error ({settings.GEMINI_MODEL}): {e}")
        raise


async def ask_groq(system_prompt: str, history: List[dict], message: str) -> str:
    """Fallback LLM handler using Groq async client."""
    groq_client = get_groq_client()
    if groq_client is None:
        raise RuntimeError("Groq client is not initialized; check GROQ_API_KEY.")

    try:
        messages = [{"role": "system", "content": system_prompt}]
        for msg in history:
            messages.append({"role": msg["role"], "content": msg["content"]})
        messages.append({"role": "user", "content": message})

        response = await asyncio.wait_for(
            groq_client.chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=messages,
            ),
            timeout=settings.LLM_TIMEOUT_SECONDS,
        )
        return response.choices[0].message.content or ""
    except asyncio.TimeoutError:
        logger.error(f"Groq request timed out after {settings.LLM_TIMEOUT_SECONDS}s")
        raise
    except Exception as e:
        logger.error(f"Groq error ({settings.GROQ_MODEL}): {e}")
        raise
