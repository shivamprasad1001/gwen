import asyncio
import logging
from typing import List

from backend.services.clients import get_gemini_client
from backend.settings import settings

logger = logging.getLogger(__name__)


async def generate_embedding(text: str) -> List[float]:
    """
    Generate a query embedding asynchronously using Google's configured embedding model.
    """
    client = get_gemini_client()
    if client is None:
        raise RuntimeError("Gemini client is not initialized; check GEMINI_API_KEY.")

    try:
        response = await asyncio.wait_for(
            client.aio.models.embed_content(
                model=settings.EMBED_MODEL,
                contents=text,
                config={
                    "task_type": "RETRIEVAL_QUERY",
                    "output_dimensionality": settings.EMBED_DIM,
                },
            ),
            timeout=settings.EMBED_TIMEOUT_SECONDS,
        )
        return list(response.embeddings[0].values)
    except asyncio.TimeoutError:
        logger.error(f"Embedding timed out after {settings.EMBED_TIMEOUT_SECONDS}s")
        raise
    except Exception as e:
        logger.error(f"Error generating embedding with {settings.EMBED_MODEL}: {e}")
        raise
