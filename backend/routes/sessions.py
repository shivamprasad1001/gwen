import logging
from typing import Optional

from fastapi import APIRouter, Header, HTTPException

from backend.services.clients import get_chat_sessions_collection

router = APIRouter()
logger = logging.getLogger(__name__)


def _serialize_session(doc: dict) -> dict:
    created = doc.get("created_at")
    updated = doc.get("updated_at") or created
    messages = []
    for m in doc.get("messages", []):
        ts = m.get("timestamp")
        messages.append({
            "id": m.get("id", ""),
            "role": m.get("role", "user"),
            "content": m.get("content", ""),
            "sources": m.get("sources", []),
            "provider": m.get("provider", ""),
            "timestamp": ts.isoformat() if hasattr(ts, "isoformat") else str(ts or ""),
        })

    first_user = next((m["content"] for m in messages if m["role"] == "user"), "")
    title = doc.get("title") or (
        first_user[:40] + ("..." if len(first_user) > 40 else "") if first_user else "New Conversation"
    )

    return {
        "id": doc.get("session_id"),
        "title": title,
        "createdAt": created.isoformat() if hasattr(created, "isoformat") else str(created or ""),
        "updatedAt": updated.isoformat() if hasattr(updated, "isoformat") else str(updated or ""),
        "messages": messages,
    }


@router.get("/sessions")
async def list_sessions(x_client_id: Optional[str] = Header(default=None)):
    if not x_client_id:
        return {"sessions": []}
    col = get_chat_sessions_collection()
    if col is None:
        return {"sessions": []}

    try:
        cursor = (
            col.find({"client_id": x_client_id})
            .sort("updated_at", -1)
            .limit(50)
        )
        docs = await cursor.to_list(length=50)
        return {"sessions": [_serialize_session(d) for d in docs]}
    except Exception as e:
        logger.error(f"Error listing sessions: {e}")
        return {"sessions": []}


@router.get("/sessions/{session_id}")
async def get_session(session_id: str, x_client_id: Optional[str] = Header(default=None)):
    col = get_chat_sessions_collection()
    if col is None:
        raise HTTPException(status_code=404, detail="Session not found")

    query = {"session_id": session_id}
    if x_client_id:
        query["client_id"] = x_client_id
    doc = await col.find_one(query)
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"session": _serialize_session(doc)}


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, x_client_id: Optional[str] = Header(default=None)):
    col = get_chat_sessions_collection()
    if col is None:
        return {"deleted": False}

    query = {"session_id": session_id}
    if x_client_id:
        query["client_id"] = x_client_id
    res = await col.delete_one(query)
    return {"deleted": res.deleted_count > 0}


@router.delete("/sessions")
async def clear_sessions(x_client_id: Optional[str] = Header(default=None)):
    if not x_client_id:
        return {"deleted_count": 0}
    col = get_chat_sessions_collection()
    if col is None:
        return {"deleted_count": 0}
    res = await col.delete_many({"client_id": x_client_id})
    return {"deleted_count": res.deleted_count}
