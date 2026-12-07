import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Header, HTTPException

from backend.models import FeedbackRequest
from backend.services.clients import get_feedback_collection

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/feedback")
async def submit_feedback(
    body: FeedbackRequest,
    x_client_id: Optional[str] = Header(default=None),
):
    col = get_feedback_collection()
    doc = {
        "session_id": body.session_id,
        "message_id": body.message_id,
        "client_id": x_client_id,
        "rating": body.rating,
        "question": body.question,
        "answer": body.answer,
        "provider": body.provider,
        "retrieved_chunks": body.retrieved_chunks,
        "comment": body.comment,
        "created_at": datetime.now(timezone.utc),
    }

    if col is None:
        logger.info(f"[FEEDBACK-NO-DB] message_id={body.message_id} rating={body.rating}")
        return {"status": "recorded", "persisted": False}

    try:
        await col.insert_one(doc)
        return {"status": "recorded", "persisted": True}
    except Exception as e:
        logger.error(f"Failed to store feedback: {e}")
        raise HTTPException(status_code=500, detail="Failed to store feedback")
