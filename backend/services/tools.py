import logging
import time
from typing import Any, Dict, List

from google.genai import types

from backend.services.bm25 import get_bm25_index
from backend.services.embedding import generate_embedding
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
    """Look up details about one of Shivam's projects by name."""
    idx = get_bm25_index()
    matches = [
        c for c in idx.chunks
        if c.get("metadata", {}).get("source") == "projects.md"
        and name.lower() in c.get("text", "").lower()
    ]
    if not matches:
        matches = idx.search(f"project {name}", top_k=2)
    if not matches:
        return {"found": False, "message": f"No project named '{name}' found in knowledge base."}
    return {
        "found": True,
        "project": [
            {
                "section": m.get("section") or m.get("metadata", {}).get("section", ""),
                "text": m.get("text", "")[:1200],
            }
            for m in matches[:2]
        ],
    }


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
                    description="Search Shivam's personal knowledge base for facts, experience, skills, or research.",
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
                    description="Get detailed information about a specific project built by Shivam.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={
                            "name": types.Schema(
                                type=types.Type.STRING,
                                description="Project name, e.g. OrchestratorFlow, Gwen, PaperMind AI, MoodifyAI.",
                            )
                        },
                        required=["name"],
                    ),
                ),
                types.FunctionDeclaration(
                    name="get_resume_link",
                    description="Get Shivam's resume PDF link, portfolio URL, and GitHub profile.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={},
                    ),
                ),
                types.FunctionDeclaration(
                    name="schedule_contact",
                    description="Get verified contact links and availability for hiring or contacting Shivam.",
                    parameters=types.Schema(
                        type=types.Type.OBJECT,
                        properties={},
                    ),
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
                "description": "Search Shivam's personal knowledge base for facts, experience, skills, or research.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "query": {"type": "string", "description": "Search query."}
                    },
                    "required": ["query"],
                },
            },
        },
        {
            "type": "function",
            "function": {
                "name": "get_project",
                "description": "Get detailed information about a specific project built by Shivam.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "name": {"type": "string", "description": "Project name."}
                    },
                    "required": ["name"],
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
