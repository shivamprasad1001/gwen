import contextvars
import json
import logging

request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar("request_id", default="-")
logger = logging.getLogger("gwen.metrics")


def log_chat_metrics(
    *,
    endpoint: str,
    session_id: str,
    provider: str,
    rewrite_ms: float,
    retrieve_ms: float,
    rerank_ms: float,
    generate_ms: float,
    total_ms: float,
    input_tokens: int = 0,
    output_tokens: int = 0,
    chunks_count: int = 0,
) -> None:
    payload = {
        "event": "chat_metrics",
        "request_id": request_id_var.get("-"),
        "endpoint": endpoint,
        "session_id": session_id,
        "provider": provider,
        "latency_ms": {
            "rewrite": round(rewrite_ms, 2),
            "retrieve": round(retrieve_ms, 2),
            "rerank": round(rerank_ms, 2),
            "generate": round(generate_ms, 2),
            "total": round(total_ms, 2),
        },
        "tokens": {
            "input": input_tokens,
            "output": output_tokens,
        },
        "chunks": chunks_count,
    }
    logger.info(json.dumps(payload))
