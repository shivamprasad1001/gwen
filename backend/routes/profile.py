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
        "role": "AI/ML Engineer · RL/MARL Researcher",
        "location": "Ghaziabad, Delhi NCR, India",
        "availability": "Available immediately (AI/ML Engineer & Research roles)",
        "links": {
            "portfolio": settings.PORTFOLIO_URL,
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
                "github_url": "https://github.com/shivamprasad1001",
                "live_url": None,
            },
            {
                "name": "Gwen AI",
                "tag": "Production · Hybrid RAG",
                "summary": "Streaming digital twin with Pinecone + BM25, native GitHub/portfolio tools & InfoCite.",
                "github_url": "https://github.com/shivamprasad1001/gwen",
                "live_url": "https://gwen.shivamprasad1001.in/",
            },
            {
                "name": "SocraticRL",
                "tag": "In Progress · PPO / MARL",
                "summary": "Multi-agent debate framework with an RL-trained PPO judge for PhD research portfolio.",
                "github_url": "https://github.com/shivamprasad1001/socraticrl",
                "live_url": None,
            },
            {
                "name": "YOLOv8 Custom Trainer",
                "tag": "Computer Vision · ~90%+ Acc",
                "summary": "Custom smartphone dataset annotated in Label Studio with fine-tuned YOLOv8 detection.",
                "github_url": "https://github.com/shivamprasad1001/yolo-custom-trainer",
                "live_url": None,
            },
        ],
    }
