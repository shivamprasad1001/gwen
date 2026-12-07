import logging
from typing import Optional
from google import genai
from groq import AsyncGroq
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pinecone import Pinecone

from backend.settings import settings

logger = logging.getLogger(__name__)

_gemini_client: Optional[genai.Client] = None
_groq_client: Optional[AsyncGroq] = None
_mongo_client: Optional[AsyncIOMotorClient] = None
_pinecone_client: Optional[Pinecone] = None
_pinecone_index = None


def get_gemini_client() -> Optional[genai.Client]:
    """Lazily initialize and return the Google GenAI client."""
    global _gemini_client
    if _gemini_client is not None:
        return _gemini_client
    if not settings.GEMINI_API_KEY:
        return None
    try:
        _gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)
        return _gemini_client
    except Exception as e:
        logger.error(f"Failed to initialize Gemini client: {e}")
        return None


def get_groq_client() -> Optional[AsyncGroq]:
    """Lazily initialize and return the AsyncGroq client."""
    global _groq_client
    if _groq_client is not None:
        return _groq_client
    if not settings.GROQ_API_KEY:
        return None
    try:
        _groq_client = AsyncGroq(api_key=settings.GROQ_API_KEY)
        return _groq_client
    except Exception as e:
        logger.error(f"Failed to initialize Groq client: {e}")
        return None


def get_mongo_db() -> Optional[AsyncIOMotorDatabase]:
    """Lazily initialize and return the MongoDB database handle."""
    global _mongo_client
    if not settings.MONGODB_URI:
        return None
    if _mongo_client is None:
        try:
            _mongo_client = AsyncIOMotorClient(
                settings.MONGODB_URI,
                serverSelectionTimeoutMS=5000,
            )
        except Exception as e:
            logger.error(f"Failed to initialize MongoDB client: {e}")
            return None
    return _mongo_client[settings.DB_NAME]


def get_knowledge_base_collection():
    db = get_mongo_db()
    return db["knowledge_base"] if db is not None else None


def get_chat_sessions_collection():
    db = get_mongo_db()
    return db["chat_sessions"] if db is not None else None


def get_feedback_collection():
    db = get_mongo_db()
    return db["feedback"] if db is not None else None


def get_pinecone_index():
    """Lazily initialize and return the Pinecone Index handle."""
    global _pinecone_client, _pinecone_index
    if _pinecone_index is not None:
        return _pinecone_index
    if not settings.PINECONE_API_KEY or not settings.PINECONE_INDEX_NAME:
        return None
    try:
        if _pinecone_client is None:
            _pinecone_client = Pinecone(api_key=settings.PINECONE_API_KEY)
        _pinecone_index = _pinecone_client.Index(settings.PINECONE_INDEX_NAME)
        return _pinecone_index
    except Exception as e:
        logger.error(f"Failed to initialize Pinecone index: {e}")
        return None


def reset_clients() -> None:
    """Reset cached clients (useful for testing)."""
    global _gemini_client, _groq_client, _mongo_client, _pinecone_client, _pinecone_index
    _gemini_client = None
    _groq_client = None
    if _mongo_client is not None:
        _mongo_client.close()
    _mongo_client = None
    _pinecone_client = None
    _pinecone_index = None
