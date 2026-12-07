from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from backend.main import app
from backend.services.live_sources import clear_live_cache, fetch_verified_page
from backend.services.tools import execute_tool


@pytest.fixture(autouse=True)
def clean_cache():
    clear_live_cache()
    yield
    clear_live_cache()


@pytest.mark.asyncio
async def test_list_github_repos_and_caching():
    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.raise_for_status = MagicMock()
    mock_resp.json.return_value = [
        {
            "name": "gwen",
            "description": "Personal AI digital twin",
            "language": "Python",
            "stargazers_count": 5,
            "forks_count": 1,
            "fork": False,
            "topics": ["rag", "fastapi"],
            "updated_at": "2026-12-01T00:00:00Z",
            "html_url": "https://github.com/shivamprasad1001/gwen",
        }
    ]

    mock_client = MagicMock()
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=False)
    mock_client.get = AsyncMock(return_value=mock_resp)

    with patch("backend.services.live_sources.httpx.AsyncClient", return_value=mock_client):
        res1 = await execute_tool("list_github_repos", {"limit": 5})
        res2 = await execute_tool("list_github_repos", {"limit": 5})

    assert res1["found"] is True
    assert res1["repos"][0]["name"] == "gwen"
    assert res2 == res1
    assert mock_client.get.call_count == 1  # served from TTL cache on second call


@pytest.mark.asyncio
async def test_read_portfolio_page_allowlist_and_ssrf_block():
    blocked = await fetch_verified_page("https://evil.example.com/secret")
    assert blocked["found"] is False
    assert "allowlist" in blocked["error"]

    mock_resp = MagicMock()
    mock_resp.status_code = 200
    mock_resp.url = "https://shivamprasad1001.in/"
    mock_resp.raise_for_status = MagicMock()
    mock_resp.text = "<html><head><title>Shivam Prasad</title></head><body><h1>AI Engineer</h1></body></html>"

    mock_client = MagicMock()
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=False)
    mock_client.get = AsyncMock(return_value=mock_resp)

    with patch("backend.services.live_sources.httpx.AsyncClient", return_value=mock_client):
        res = await execute_tool("read_portfolio_page", {"target": "portfolio"})

    assert res["found"] is True
    assert res["title"] == "Shivam Prasad"
    assert "AI Engineer" in res["excerpt"]


def test_stream_emits_tool_event():
    client = TestClient(app)

    async def fake_stream(*args, **kwargs):
        yield {"type": "tool", "tool": "list_github_repos", "args": {"limit": 5}}
        yield {"type": "delta", "text": "Here are Shivam's repos."}
        yield {"type": "meta", "provider": "gemini", "model": "gemini-2.5-flash", "tool_steps": [{"tool": "list_github_repos"}]}

    with (
        patch("backend.routes.chat.rewrite_query", new=AsyncMock(return_value="repos")),
        patch("backend.routes.chat.generate_embedding", new=AsyncMock(return_value=[0.1] * 768)),
        patch("backend.routes.chat.hybrid_search_with_metrics", new=AsyncMock(return_value=([], {"retrieve_ms": 0.5, "rerank_ms": 0.1}))),
        patch("backend.routes.chat.stream_reply", side_effect=fake_stream),
        patch("backend.routes.chat.log_session", new=AsyncMock()),
    ):
        resp = client.post("/api/chat/stream", json={"message": "Show me his GitHub repos", "history": []})
        assert resp.status_code == 200
        assert "event: tool" in resp.text
        assert "list_github_repos" in resp.text


def test_live_profile_endpoint():
    client = TestClient(app)
    with patch("backend.routes.profile.fetch_github_repos", new=AsyncMock(return_value={"found": True, "repos": [{"name": "gwen", "stars": 5}]})):
        resp = client.get("/api/profile/live")
        assert resp.status_code == 200
        data = resp.json()
        assert data["owner"]
        assert data["github"]["live"] is True
        assert data["github"]["repos"][0]["name"] == "gwen"
        assert len(data["featured_projects"]) >= 1
