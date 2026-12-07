import asyncio
import logging
from typing import Any, Dict, List

from backend.services.clients import get_pinecone_index
from backend.settings import settings

logger = logging.getLogger(__name__)


async def pinecone_search(
    query_embedding: List[float],
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """
    Query Pinecone asynchronously for relevant knowledge chunks.
    Returns a list of chunk dicts ({text, source, score, section}) or [] on failure.
    """
    index = get_pinecone_index()
    if index is None:
        logger.warning("Pinecone index not initialized; returning empty context.")
        return []

    try:
        query_response = await asyncio.wait_for(
            asyncio.to_thread(
                index.query,
                vector=query_embedding,
                top_k=top_k,
                include_metadata=True,
                namespace=settings.PINECONE_NAMESPACE,
            ),
            timeout=settings.PINECONE_TIMEOUT_SECONDS,
        )

        matches = query_response.get("matches", [])
        if not matches:
            return []

        chunks: List[Dict[str, Any]] = []
        for match in matches:
            metadata = match.get("metadata", {}) or {}
            text = metadata.get("text", "")
            if text:
                chunks.append({
                    "id": match.get("id", ""),
                    "text": text,
                    "source": metadata.get("source", "unknown"),
                    "section": metadata.get("section", ""),
                    "score": float(match.get("score", 0.0)),
                })
        return chunks
    except asyncio.TimeoutError:
        logger.error(f"Pinecone search timed out after {settings.PINECONE_TIMEOUT_SECONDS}s")
        return []
    except Exception as e:
        logger.error(f"Pinecone search error: {e}")
        return []
