from fastapi import APIRouter

from backend.services.live_sources import fetch_github_repos
from backend.settings import settings

router = APIRouter()


@router.get("/profile/live")
async def get_live_profile():
    """Return Shivam's identity summary, featured projects, and live public GitHub repos."""
    gh = await fetch_github_repos(limit=8, sort="updated")
    return {
        "owner": settings.OWNER_NAME,
        "role": "AI/ML Engineer · Co-founder @ TriviLabs · RL/MARL Researcher",
        "location": "Ghaziabad, Delhi NCR, India",
        "availability": "Available immediately (AI/ML Engineer & Research roles)",
        "links": {
            "portfolio": settings.PORTFOLIO_URL,
            "agency": settings.AGENCY_URL,
            "github": f"https://github.com/{settings.GITHUB_USERNAME}",
            "resume": "/resume.pdf",
        },
        "active_models": {
            "primary": settings.GEMINI_MODEL,
            "fallback": settings.GROQ_MODEL,
            "embed": settings.EMBED_MODEL,
        },
        "github": {
            "username": settings.GITHUB_USERNAME,
            "live": gh.get("found", False),
            "repos": gh.get("repos", []),
        },
        "featured_projects": [
            {
                "name": "OrchestratorFlow",
                "tag": "NGAISL2026 · 88% Success",
                "summary": "5-agent code generation & review-test-correction system with 40-page B.Tech thesis.",
            },
            {
                "name": "Gwen AI",
                "tag": "Production · Hybrid RAG",
                "summary": "Streaming digital twin with Pinecone + BM25, native GitHub/portfolio tools & InfoCite.",
            },
            {
                "name": "Cooperative Multi-Agent Debate",
                "tag": "In Progress · PPO / MARL",
                "summary": "Adversarial multi-agent debate framework using PPO for PhD research portfolio.",
            },
            {
                "name": "Textile Defect Detection",
                "tag": "NITRA 2026 · 94% Acc",
                "summary": "ResNet-50 + Grad-CAM visual explanation pipeline trained on AITEX dataset.",
            },
        ],
    }
