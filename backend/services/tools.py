import logging
import time
from typing import Any, Dict, List

from google.genai import types

from backend.services.bm25 import get_bm25_index
from backend.services.embedding import generate_embedding
from backend.services.live_sources import (
    fetch_github_repo_detail,
    fetch_github_repos,
    fetch_verified_page,
)
from backend.services.retriever import hybrid_search

logger = logging.getLogger(__name__)


async def tool_search_knowledge(query: str) -> Dict[str, Any]:
    """Search Shivam's knowledge base for a specific query."""
    query_emb = None
    try:
        query_emb = await generate_embedding(query)
    except Exception:
        query_emb = None

    chunks = await hybrid_search(query_text=query, query_embedding=query_emb, top_k=3)
    if not chunks:
        return {"found": False, "results": [], "message": "No matching knowledge found."}

    return {
        "found": True,
        "results": [
            {
                "source": c.get("source", ""),
                "section": c.get("section", ""),
                "text": c.get("text", "")[:900],
            }
            for c in chunks
        ],
    }


async def tool_get_project(name: str) -> Dict[str, Any]:
    """Look up details about one of Shivam's projects from both local docs and live GitHub."""
    idx = get_bm25_index()
    matches = [
        c for c in idx.chunks
        if c.get("metadata", {}).get("source") == "projects.md"
        and name.lower() in c.get("text", "").lower()
    ]
    if not matches:
        matches = idx.search(f"project {name}", top_k=2)

    local_info = [
        {
            "section": m.get("section") or m.get("metadata", {}).get("section", ""),
            "text": m.get("text", "")[:1200],
        }
        for m in matches[:2]
    ]

    # Also check live GitHub repo if available
    slug_candidate = name.strip().lower().replace(" ", "-")
    github_info = await fetch_github_repo_detail(slug_candidate)
    if not github_info.get("found") and " " not in name.strip():
        github_info = {"found": False}

    if not local_info and not github_info.get("found"):
        return {"found": False, "message": f"No project named '{name}' found."}

    return {
        "found": True,
        "local_knowledge": local_info,
        "github_live": github_info if github_info.get("found") else None,
    }


async def tool_list_github_repos(limit: int = 12, sort: str = "updated") -> Dict[str, Any]:
    """List Shivam's public GitHub repositories in real time."""
    return await fetch_github_repos(limit=limit, sort=sort)


async def tool_read_portfolio_page(target: str = "portfolio") -> Dict[str, Any]:
    """Read live content from Shivam's portfolio, blog, TriviLabs, or GitHub profile."""
    return await fetch_verified_page(target)


async def tool_get_resume_link() -> Dict[str, Any]:
    """Return Shivam's verified resume and portfolio links."""
    return {
        "resume_pdf": "/resume.pdf",
        "portfolio": "https://shivamprasad1001.in",
        "github": "https://github.com/shivamprasad1001",
    }


async def tool_schedule_contact() -> Dict[str, Any]:
    """Return verified ways to contact or schedule with Shivam / TriviLabs."""
    return {
        "portfolio_contact": "https://shivamprasad1001.in",
        "agency_contact": "https://trivilabs.in",
        "github": "https://github.com/shivamprasad1001",
        "location": "Ghaziabad, Delhi NCR, India",
        "availability": "Available immediately for AI/ML Engineer roles, Research positions (Remote or Hybrid).",
    }


async def execute_tool(name: str, args: Dict[str, Any]) -> Dict[str, Any]:
    """Dispatch a native tool call and log execution timing."""
    t0 = time.perf_counter()
    try:
        if name == "search_knowledge":
            result = await tool_search_knowledge(str(args.get("query", "")))
        elif name == "get_project":
            result = await tool_get_project(str(args.get("name", "")))
        elif name == "list_github_repos":
            result = await tool_list_github_repos(
                limit=int(args.get("limit", 12)),
                sort=str(args.get("sort", "updated")),
            )
        elif name == "read_portfolio_page":
            result = await tool_read_portfolio_page(str(args.get("target", "portfolio")))
        elif name == "get_resume_link":
            result = await tool_get_resume_link()
        elif name == "schedule_contact":
            result = await tool_schedule_contact()
        else:
            result = {"error": f"Unknown tool: {name}"}
    except Exception as e:
        logger.error(f"Tool '{name}' failed: {e}")
        result = {"error": str(e)}

    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    logger.info(f"[TOOL] name={name} args={args} latency_ms={elapsed_ms:.1f}")
    return result


def get_gemini_tools() -> List[types.Tool]:
    """Native FunctionDeclaration schemas for Google GenAI SDK."""
    return [
        types.Tool(
            function_declarations=[
                types.FunctionDeclaration(
                    name="search_knowledge",
                    description="Search Shivam's curated personal knowledge base for facts, experience, skills, or research.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "query": types.Schema(
                                type=types.Type.STRING,
                                description="Search query about Shivam, his research, or his work.",
                            )
                        },
                        required=["query"],
                    ),
                ),
                types.FunctionDeclaration(
                    name="get_project",
                    description="Get detailed info about a specific project built by Shivam from local docs and live GitHub repo/README.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "name": types.Schema(
                                type=types.Type.STRING,
                                description="Project or GitHub repo name, e.g. OrchestratorFlow, Gwen, papermind-ai, MoodifyAI.",
                            )
                        },
                        required=["name"],
                    ),
                ),
                types.FunctionDeclaration(
                    name="list_github_repos",
                    description="Fetch Shivam's live public GitHub repositories with stars, languages, descriptions, and recent updates.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "limit": types.Schema(
                                type=types.Type.INTEGER,
                                description="Number of repositories to fetch (1-30, default 12).",
                            ),
                            "sort": types.Schema(
                                type=types.Type.STRING,
                                description="Sort order: updated, created, pushed, or full_name.",
                            ),
                        },
                    ),
                ),
                types.FunctionDeclaration(
                    name="read_portfolio_page",
                    description="Read live content from Shivam's verified pages: 'portfolio', 'blog', 'trivilabs', 'github', or a verified URL.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "target": types.Schema(
                                type=types.Type.STRING,
                                description="Target page: 'portfolio', 'blog', 'trivilabs', 'github', or verified URL.",
                            )
                        },
                        required=["target"],
                    ),
                ),
                types.FunctionDeclaration(
                    name="get_resume_link",
                    description="Get Shivam's resume PDF link, portfolio URL, and GitHub profile.",
                    parameters=types.Schema(type=types.Type.OBJECT, properties={}),
                ),
                types.FunctionDeclaration(
                    name="schedule_contact",
                    description="Get verified contact links and availability for hiring or contacting Shivam.",
                    parameters=types.Schema(type=types.Type.OBJECT, properties={}),
                ),
            ]
        )
    ]


def get_openai_tools() -> List[Dict[str, Any]]:
    """OpenAI-compatible tool schemas for Groq / Ollama."""
    return [
        {
            "type": "function",
            "function": {
                "name": "search_knowledge",
                "description": "Search Shivam's curated personal knowledge base for facts, experience, skills, or research.",
                "parameters": {
                    "type": "object",
                    "properties": {"query": {"type": "string", "description": "Search query."}},
                    "required": ["query"],
                },
            },
        },
        {
            "type": "function",
            "function": {
                "name": "get_project",
                "description": "Get detailed info about a specific project from local docs and live GitHub.",
                "parameters": {
                    "type": "object",
                    "properties": {"name": {"type": "string", "description": "Project or repo name."}},
                    "required": ["name"],
                },
            },
        },
        {
            "type": "function",
            "function": {
                "name": "list_github_repos",
                "description": "Fetch Shivam's live public GitHub repositories.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "limit": {"type": "integer", "description": "Max repos (1-30)."},
                        "sort": {"type": "string", "description": "updated | created | pushed | full_name"},
                    },
                },
            },
        },
        {
            "type": "function",
            "function": {
                "name": "read_portfolio_page",
                "description": "Read live content from Shivam's portfolio, blog, trivilabs, or github.",
                "parameters": {
                    "type": "object",
                    "properties": {"target": {"type": "string", "description": "portfolio | blog | trivilabs | github | URL"}},
                    "required": ["target"],
                },
            },
        },
        {
            "type": "function",
            "function": {
                "name": "get_resume_link",
                "description": "Get Shivam's resume PDF link, portfolio URL, and GitHub profile.",
                "parameters": {"type": "object", "properties": {}},
            },
        },
        {
            "type": "function",
            "function": {
                "name": "schedule_contact",
                "description": "Get verified contact links and availability for hiring or contacting Shivam.",
                "parameters": {"type": "object", "properties": {}},
            },
        },
    ]
