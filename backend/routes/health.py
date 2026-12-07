import asyncio
import logging

from fastapi import APIRouter

from backend.models import HealthResponse
from backend.services.clients import get_mongo_db, get_pinecone_index
from backend.settings import settings

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/health", response_model=HealthResponse)
async def health_check():
    mongodb_status = "unhealthy"
    pinecone_status = "unhealthy"

    db = get_mongo_db()
    if db is not None:
        try:
            await asyncio.wait_for(db.command("ping"), timeout=5.0)
            mongodb_status = "healthy"
        except Exception as e:
            logger.warning(f"MongoDB health check failed: {e}")

    pinecone_index = get_pinecone_index()
    if pinecone_index is not None:
        try:
            stats = await asyncio.wait_for(
                asyncio.to_thread(pinecone_index.describe_index_stats),
                timeout=settings.PINECONE_TIMEOUT_SECONDS,
            )
            if stats:
                pinecone_status = "healthy"
        except Exception as e:
            logger.warning(f"Pinecone health check failed: {e}")

    import backend.main as main_module

    knowledge_loaded = len(main_module.knowledge_context) > 0
    overall = (
        "ok"
        if (mongodb_status == "healthy" or pinecone_status == "healthy" or knowledge_loaded)
        else "degraded"
    )

    return {
        "status": overall,
        "mongodb": mongodb_status,
        "pinecone": pinecone_status,
        "knowledge_loaded": knowledge_loaded,
        "active_models": {
            "gemini": settings.GEMINI_MODEL if settings.GEMINI_API_KEY else None,
            "groq": settings.GROQ_MODEL if settings.GROQ_API_KEY else None,
            "ollama": settings.OLLAMA_MODEL if settings.OLLAMA_ENABLED else None,
            "embed": settings.EMBED_MODEL,
        },
    }
