import asyncio
import logging
from typing import List, Tuple

from backend.services.clients import get_gemini_client, get_groq_client
from backend.settings import settings

logger = logging.getLogger(__name__)

SUMMARIZE_PROMPT = """Summarize the earlier conversation turns below into 3-5 concise bullet points.
Preserve key entities, user questions, and facts discussed. Do not invent anything.

Conversation:
{turns_text}

Concise summary:"""


async def prepare_history(history: List[dict]) -> Tuple[str, List[dict]]:
    """
    Keep long conversations within the context window by summarizing older turns
    when history exceeds MEMORY_SUMMARIZE_THRESHOLD.
    Returns (summary_text, recent_history).
    """
    if len(history) <= settings.MEMORY_SUMMARIZE_THRESHOLD:
        return "", history

    keep = settings.MEMORY_MAX_RECENT_TURNS
    older = history[:-keep]
    recent = history[-keep:]

    turns_text = "\n".join(
        f"{t.get('role', 'user')}: {str(t.get('content', ''))[:300]}"
        for t in older
    )
    prompt = SUMMARIZE_PROMPT.format(turns_text=turns_text[:4000])

    gemini_client = get_gemini_client()
    if gemini_client is not None:
        try:
            resp = await asyncio.wait_for(
                gemini_client.aio.models.generate_content(
                    model=settings.GEMINI_MODEL,
                    contents=prompt,
                    config={"temperature": 0.0, "max_output_tokens": 200},
                ),
                timeout=8.0,
            )
            summary = (resp.text or "").strip()
            if summary:
                return summary, recent
        except Exception as e:
            logger.warning(f"History summarization (Gemini) failed: {e}")

    groq_client = get_groq_client()
    if groq_client is not None:
        try:
            resp = await asyncio.wait_for(
                groq_client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.0,
                    max_tokens=200,
                ),
                timeout=8.0,
            )
            summary = (resp.choices[0].message.content or "").strip()
            if summary:
                return summary, recent
        except Exception as e:
            logger.warning(f"History summarization (Groq) failed: {e}")

    # Deterministic fallback summary
    fallback_lines = [
        f"- {t.get('role', 'user')}: {str(t.get('content', ''))[:100]}"
        for t in older[-4:]
    ]
    return "\n".join(fallback_lines), recent
