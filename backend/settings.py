import logging
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    """Centralized configuration system using Pydantic BaseSettings."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Database
    MONGODB_URI: str = ""
    DB_NAME: str = "personal_ai_db"

    # AI Providers & Models
    GEMINI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.5-flash"
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    OLLAMA_ENABLED: bool = False
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3.2"
    EMBED_MODEL: str = "gemini-embedding-001"
    EMBED_DIM: int = 768

    # Circuit Breaker & Agent
    CIRCUIT_BREAKER_THRESHOLD: int = 3
    CIRCUIT_BREAKER_COOLDOWN_SECONDS: float = 60.0
    MAX_TOOL_CALLS: int = 5

    # Live Digital Twin Sources (GitHub & Portfolio)
    GITHUB_USERNAME: str = "shivamprasad1001"
    GITHUB_TOKEN: str = ""
    PORTFOLIO_URL: str = "https://shivamprasad1001.in"
    AGENCY_URL: str = "https://trivilabs.in"
    LIVE_TOOL_CACHE_TTL_SECONDS: int = 300
    LIVE_TOOL_TIMEOUT_SECONDS: float = 8.0

    # Conversation Memory
    MEMORY_SUMMARIZE_THRESHOLD: int = 10
    MEMORY_MAX_RECENT_TURNS: int = 8

    # Timeouts (seconds)
    LLM_TIMEOUT_SECONDS: float = 30.0
    EMBED_TIMEOUT_SECONDS: float = 15.0
    PINECONE_TIMEOUT_SECONDS: float = 10.0

    # RAG Configuration (Pinecone & Hybrid Retrieval)
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX_NAME: str = "personal-knowledge"
    PINECONE_NAMESPACE: str = "v1"
    TOP_K: int = 5
    RETRIEVAL_CANDIDATES: int = 20
    RETRIEVAL_MIN_SCORE: float = 0.35
    BM25_MIN_SCORE: float = 2.5
    RERANK_MODE: str = "heuristic"  # heuristic | llm
    QUERY_REWRITE_ENABLED: bool = True
    QUERY_REWRITE_TIMEOUT_SECONDS: float = 8.0

    # App & Security
    ADMIN_TOKEN: str = ""
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"
    DATA_FOLDER: str = "data/"
    OWNER_NAME: str = "Shivam Prasad"

    # Rate Limiting & Request Limits
    RATE_LIMIT_CHAT: str = "20/minute"
    RATE_LIMIT_SUGGESTIONS: str = "30/minute"
    MAX_REQUEST_BYTES: int = 65536  # 64 KB

    # Self-ping (for Render free-tier keepalive)
    SELF_PING_ENABLED: bool = False
    SELF_PING_INTERVAL_MINUTES: int = 10
    SELF_URL: str = ""

    # Strict startup validation (set True in production)
    STRICT_ENV_VALIDATION: bool = False

    def get_allowed_origins(self) -> List[str]:
        """Parse explicit CORS allowlist; never allow wildcard '*' with credentials."""
        origins = [
            o.strip().rstrip("/")
            for o in self.ALLOWED_ORIGINS.split(",")
            if o.strip() and o.strip() != "*"
        ]
        if "*" in self.ALLOWED_ORIGINS:
            logger.warning(
                "Wildcard '*' in ALLOWED_ORIGINS is ignored for security; "
                "configure explicit origins instead."
            )
        return origins


settings = Settings()


def validate_settings(cfg: Settings = settings) -> List[str]:
    """
    Validate environment configuration at startup.
    Returns a list of warning/error messages and raises ValueError if
    STRICT_ENV_VALIDATION is True and required keys are missing.
    """
    issues: List[str] = []

    if not cfg.GEMINI_API_KEY and not cfg.GROQ_API_KEY:
        issues.append("Neither GEMINI_API_KEY nor GROQ_API_KEY is set; chat will fail.")
    elif not cfg.GEMINI_API_KEY:
        issues.append("GEMINI_API_KEY is not set; primary LLM and embeddings are unavailable.")
    elif not cfg.GROQ_API_KEY:
        issues.append("GROQ_API_KEY is not set; fallback LLM is unavailable.")

    if not cfg.PINECONE_API_KEY:
        issues.append("PINECONE_API_KEY is not set; vector retrieval is disabled.")
    if not cfg.MONGODB_URI:
        issues.append("MONGODB_URI is not set; session persistence is disabled.")
    if not cfg.ADMIN_TOKEN:
        issues.append("ADMIN_TOKEN is not set; admin endpoints will reject all requests.")
    if not cfg.get_allowed_origins():
        issues.append("ALLOWED_ORIGINS has no valid explicit origins.")
    if cfg.SELF_PING_ENABLED and not cfg.SELF_URL:
        issues.append("SELF_PING_ENABLED is true but SELF_URL is empty.")

    for msg in issues:
        logger.warning(f"[CONFIG] {msg}")

    if cfg.STRICT_ENV_VALIDATION and (
        (not cfg.GEMINI_API_KEY and not cfg.GROQ_API_KEY)
        or not cfg.PINECONE_API_KEY
        or not cfg.MONGODB_URI
    ):
        raise RuntimeError(
            "Startup aborted due to missing required environment variables:\n- "
            + "\n- ".join(issues)
        )

    return issues
