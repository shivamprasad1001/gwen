from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.services.llm import CircuitBreaker, LLMResult, circuit_breaker, generate_reply
from backend.services.memory import prepare_history
from backend.services.tools import execute_tool


@pytest.fixture(autouse=True)
def reset_cb():
    circuit_breaker.reset()
    yield
    circuit_breaker.reset()


def test_circuit_breaker_and_fallback():
    cb = CircuitBreaker(threshold=2, cooldown_seconds=60.0)
    assert not cb.is_open("gemini")
    cb.record_failure("gemini")
    assert not cb.is_open("gemini")
    cb.record_failure("gemini")
    assert cb.is_open("gemini")
    cb.record_success("gemini")
    assert not cb.is_open("gemini")


@pytest.mark.asyncio
async def test_generate_reply_falls_back_to_groq():
    groq_result = LLMResult(text="Answered by Groq", provider="groq", model="llama-3.3-70b-versatile")
    with (
        patch("backend.services.llm._run_gemini", new=AsyncMock(side_effect=TimeoutError("timeout"))),
        patch("backend.services.llm._run_groq", new=AsyncMock(return_value=groq_result)),
    ):
        res = await generate_reply("sys", [], "Hello", use_tools=False)
        assert res.provider == "groq"
        assert res.text == "Answered by Groq"


@pytest.mark.asyncio
async def test_native_tools_execution():
    resume = await execute_tool("get_resume_link", {})
    assert resume["resume_pdf"] == "/resume.pdf"

    contact = await execute_tool("schedule_contact", {})
    assert "shivamprasad1001.in" in contact["portfolio_contact"]
    assert "github.com" in contact["github"]

    proj = await execute_tool("get_project", {"name": "OrchestratorFlow"})
    assert proj["found"] is True


@pytest.mark.asyncio
async def test_memory_summarizes_long_history():
    long_history = [
        {"role": "user" if i % 2 == 0 else "assistant", "content": f"Turn {i}"}
        for i in range(14)
    ]
    with (
        patch("backend.services.memory.get_gemini_client", return_value=None),
        patch("backend.services.memory.get_groq_client", return_value=None),
    ):
        summary, recent = await prepare_history(long_history)
        assert summary != ""
        assert len(recent) == 8


def test_chat_stream_sse_and_feedback_and_sessions():
    client = TestClient(app)

    async def fake_stream(*args, **kwargs):
        yield {"type": "delta", "text": "Hello "}
        yield {"type": "delta", "text": "world!"}
        yield {"type": "meta", "provider": "gemini", "model": "gemini-2.5-flash", "tool_steps": []}

    with (
        patch("backend.routes.chat.rewrite_query", new=AsyncMock(return_value="Hello")),
        patch("backend.routes.chat.generate_embedding", new=AsyncMock(return_value=[0.1] * 768)),
        patch("backend.routes.chat.hybrid_search", new=AsyncMock(return_value=[])),
        patch("backend.routes.chat.stream_reply", side_effect=fake_stream),
        patch("backend.routes.chat.log_session", new=AsyncMock()),
    ):
        resp = client.post(
            "/api/chat/stream",
            json={"message": "Hello", "history": []},
            headers={"X-Client-Id": "test-client-123"},
        )
        assert resp.status_code == 200
        body = resp.text
        assert "event: meta" in body
        assert "event: delta" in body
        assert "Hello " in body
        assert "event: done" in body

    fb = client.post(
        "/api/feedback",
        json={
            "session_id": "s1",
            "message_id": "m1",
            "rating": "up",
            "question": "Hi",
            "answer": "Hello!",
            "provider": "gemini",
        },
        headers={"X-Client-Id": "test-client-123"},
    )
    assert fb.status_code == 200
    assert fb.json()["status"] == "recorded"

    sess = client.get("/api/sessions", headers={"X-Client-Id": "test-client-123"})
    assert sess.status_code == 200
    assert "sessions" in sess.json()
