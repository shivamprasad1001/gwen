import logging
import uuid
from contextlib import asynccontextmanager

import httpx
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from backend.logging_utils import request_id_var
from backend.rate_limit import limiter
from backend.routes import admin, chat, feedback, health, profile, sessions, suggestions
from backend.services.knowledge_loader import build_knowledge_context
from backend.settings import settings, validate_settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# Global Knowledge Context
knowledge_context = ""
scheduler = AsyncIOScheduler()


async def self_ping():
    if not settings.SELF_URL:
        return
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(settings.SELF_URL)
            logger.info(f"Self ping - Status: {response.status_code}")
    except Exception as e:
        logger.error(f"Self ping failed: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    global knowledge_context
    validate_settings(settings)
    logger.info("Starting up PersonalAI: Initializing Knowledge Base...")
    try:
        knowledge_context = await build_knowledge_context()
        logger.info(f"Knowledge loaded: {len(knowledge_context)} characters.")
    except Exception as e:
        logger.error(f"Knowledge load failure: {e}")

    if settings.SELF_PING_ENABLED and settings.SELF_URL:
        scheduler.add_job(
            self_ping,
            "interval",
            minutes=settings.SELF_PING_INTERVAL_MINUTES,
        )
        scheduler.start()
        logger.info(
            f"Self-ping scheduler started (every {settings.SELF_PING_INTERVAL_MINUTES}m)."
        )

    yield

    if scheduler.running:
        scheduler.shutdown()
    logger.info("Shutting down PersonalAI...")


app = FastAPI(
    title="PersonalAI Public Identity Bot",
    description="RAG-powered personal agent representing Shivam Prasad (Gwen).",
    version="2.0.0",
    lifespan=lifespan,
)

# Rate limiting
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# Request ID & size limit middleware
@app.middleware("http")
async def request_context_and_size_limit(request: Request, call_next):
    req_id = request.headers.get("x-request-id") or str(uuid.uuid4())
    token = request_id_var.set(req_id)
    try:
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > settings.MAX_REQUEST_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": "Request payload too large."},
                    )
            except ValueError:
                return JSONResponse(
                    status_code=400,
                    content={"detail": "Invalid Content-Length header."},
                )
        body = await request.body()
        if len(body) > settings.MAX_REQUEST_BYTES:
            return JSONResponse(
                status_code=413,
                content={"detail": "Request payload too large."},
            )
        response = await call_next(request)
        response.headers["X-Request-Id"] = req_id
        return response
    finally:
        request_id_var.reset(token)


# CORS Configuration (explicit allowlist only)
allow_origins = settings.get_allowed_origins()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-Admin-Token", "X-Client-Id"],
)

# Register Routers
app.include_router(chat.router, prefix="/api")
app.include_router(sessions.router, prefix="/api")
app.include_router(feedback.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(profile.router, prefix="/api")
app.include_router(suggestions.router, prefix="/api")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
