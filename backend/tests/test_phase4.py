from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from backend.main import app
from backend.services.llm import LLMResult


def test_request_id_header_and_health_active_models():
    client = TestClient(app)

    health = client.get("/api/health", headers={"X-Request-Id": "req-test-42"})
    assert health.status_code == 200
    assert health.headers.get("X-Request-Id") == "req-test-42"
    data = health.json()
    assert "active_models" in data
    assert "embed" in data["active_models"]


def test_structured_metrics_logged_on_chat():
    client = TestClient(app)
    with (
        patch("backend.routes.chat.rewrite_query", new=AsyncMock(return_value="Hi")),
        patch("backend.routes.chat.generate_embedding", new=AsyncMock(return_value=[0.1] * 768)),
        patch("backend.routes.chat.hybrid_search_with_metrics", new=AsyncMock(return_value=([], {"retrieve_ms": 1.2, "rerank_ms": 0.3}))),
        patch("backend.routes.chat.generate_reply", new=AsyncMock(return_value=LLMResult(text="Hello!", provider="gemini", model="gemini-2.5-flash", input_tokens=10, output_tokens=5))),
        patch("backend.routes.chat.log_session", new=AsyncMock()),
        patch("backend.routes.chat.log_chat_metrics") as mock_metrics,
    ):
        resp = client.post("/api/chat", json={"message": "Hi", "history": []})
        assert resp.status_code == 200
        assert resp.headers.get("X-Request-Id")
        mock_metrics.assert_called_once()
        kwargs = mock_metrics.call_args.kwargs
        assert kwargs["endpoint"] == "/api/chat"
        assert kwargs["provider"] == "gemini"
        assert kwargs["input_tokens"] == 10
        assert kwargs["output_tokens"] == 5
