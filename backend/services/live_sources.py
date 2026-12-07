import base64
import html
import logging
import re
import time
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlparse

import httpx

from backend.settings import settings

logger = logging.getLogger(__name__)

_cache: Dict[str, Tuple[float, Any]] = {}

_ALLOWED_DOMAINS = {
    "shivamprasad1001.in",
    "www.shivamprasad1001.in",
    "trivilabs.in",
    "www.trivilabs.in",
    "github.com",
}


def clear_live_cache() -> None:
    _cache.clear()


def _get_cached(key: str) -> Optional[Any]:
    entry = _cache.get(key)
    if not entry:
        return None
    expires_at, value = entry
    if time.monotonic() > expires_at:
        _cache.pop(key, None)
        return None
    return value


def _set_cached(key: str, value: Any) -> None:
    _cache[key] = (time.monotonic() + settings.LIVE_TOOL_CACHE_TTL_SECONDS, value)


def _github_headers() -> Dict[str, str]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "Gwen-Personal-AI",
    }
    if settings.GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"
    return headers


async def fetch_github_repos(limit: int = 12, sort: str = "updated") -> Dict[str, Any]:
    """Fetch Shivam's public GitHub repositories via the GitHub REST API."""
    limit = max(1, min(limit, 30))
    sort = sort if sort in {"updated", "created", "pushed", "full_name"} else "updated"
    cache_key = f"gh_repos:{settings.GITHUB_USERNAME}:{limit}:{sort}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    url = (
        f"https://api.github.com/users/{settings.GITHUB_USERNAME}/repos"
        f"?sort={sort}&per_page={limit}&type=owner"
    )
    try:
        async with httpx.AsyncClient(timeout=settings.LIVE_TOOL_TIMEOUT_SECONDS) as client:
            resp = await client.get(url, headers=_github_headers())
            resp.raise_for_status()
            raw_repos = resp.json()

        repos: List[Dict[str, Any]] = []
        for r in raw_repos:
            repos.append({
                "name": r.get("name", ""),
                "description": r.get("description") or "",
                "language": r.get("language") or "",
                "stars": r.get("stargazers_count", 0),
                "forks": r.get("forks_count", 0),
                "fork": bool(r.get("fork", False)),
                "topics": r.get("topics", []),
                "updated_at": r.get("updated_at", ""),
                "url": r.get("html_url", ""),
            })

        result = {
            "found": True,
            "username": settings.GITHUB_USERNAME,
            "count": len(repos),
            "repos": repos,
        }
        _set_cached(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"GitHub repos fetch failed: {e}")
        return {"found": False, "error": str(e), "repos": []}


async def fetch_github_repo_detail(repo_name: str) -> Dict[str, Any]:
    """Fetch metadata and README excerpt for a specific public GitHub repo."""
    slug = repo_name.strip().split("/")[-1]
    if not slug:
        return {"found": False, "error": "Empty repo name"}

    cache_key = f"gh_repo:{settings.GITHUB_USERNAME}:{slug.lower()}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    base_url = f"https://api.github.com/repos/{settings.GITHUB_USERNAME}/{slug}"
    try:
        async with httpx.AsyncClient(timeout=settings.LIVE_TOOL_TIMEOUT_SECONDS) as client:
            repo_resp = await client.get(base_url, headers=_github_headers())
            if repo_resp.status_code == 404:
                return {"found": False, "message": f"Repo '{slug}' not found on GitHub."}
            repo_resp.raise_for_status()
            r = repo_resp.json()

            readme_excerpt = ""
            readme_resp = await client.get(f"{base_url}/readme", headers=_github_headers())
            if readme_resp.status_code == 200:
                rm_data = readme_resp.json()
                encoded = rm_data.get("content", "")
                if encoded:
                    try:
                        decoded = base64.b64decode(encoded).decode("utf-8", errors="ignore")
                        readme_excerpt = decoded[:1500].strip()
                    except Exception:
                        readme_excerpt = ""

        result = {
            "found": True,
            "name": r.get("name", ""),
            "description": r.get("description") or "",
            "language": r.get("language") or "",
            "stars": r.get("stargazers_count", 0),
            "forks": r.get("forks_count", 0),
            "topics": r.get("topics", []),
            "updated_at": r.get("updated_at", ""),
            "url": r.get("html_url", ""),
            "homepage": r.get("homepage") or "",
            "readme_excerpt": readme_excerpt,
        }
        _set_cached(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"GitHub repo detail fetch failed ({slug}): {e}")
        return {"found": False, "error": str(e)}


def _extract_readable_text(raw_html: str) -> Tuple[str, str]:
    title_match = re.search(r"<title[^>]*>(.*?)</title>", raw_html, re.IGNORECASE | re.DOTALL)
    title = html.unescape(title_match.group(1)).strip() if title_match else ""

    cleaned = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", raw_html, flags=re.IGNORECASE | re.DOTALL)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    cleaned = html.unescape(cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return title, cleaned[:2500]


async def fetch_verified_page(target: str) -> Dict[str, Any]:
    """
    Fetch readable content from Shivam's verified portfolio, blog, agency, or GitHub URLs.
    Rejects non-allowlisted domains to prevent SSRF.
    """
    t = target.strip().lower()
    if t in {"portfolio", "home", ""}:
        url = settings.PORTFOLIO_URL
    elif t == "blog":
        url = f"{settings.PORTFOLIO_URL.rstrip('/')}/blog"
    elif t in {"trivilabs", "agency"}:
        url = settings.AGENCY_URL
    elif t == "github":
        url = f"https://github.com/{settings.GITHUB_USERNAME}"
    elif target.startswith(("http://", "https://")):
        url = target.strip()
    else:
        return {"found": False, "error": "Target must be 'portfolio', 'blog', 'trivilabs', 'github', or a verified URL."}

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if host not in _ALLOWED_DOMAINS:
        return {
            "found": False,
            "error": f"Domain '{host}' is not in Shivam's verified allowlist.",
        }

    cache_key = f"page:{url}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    try:
        async with httpx.AsyncClient(
            timeout=settings.LIVE_TOOL_TIMEOUT_SECONDS,
            follow_redirects=True,
        ) as client:
            resp = await client.get(url, headers={"User-Agent": "Gwen-Personal-AI"})
            resp.raise_for_status()
            title, excerpt = _extract_readable_text(resp.text)

        result = {
            "found": True,
            "url": str(resp.url),
            "title": title,
            "excerpt": excerpt,
        }
        _set_cached(cache_key, result)
        return result
    except Exception as e:
        logger.warning(f"Verified page fetch failed ({url}): {e}")
        return {"found": False, "url": url, "error": str(e)}
