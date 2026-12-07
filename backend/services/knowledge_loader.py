import logging
from backend.settings import settings

logger = logging.getLogger(__name__)


def get_core_profile() -> str:
    """
    Short core identity profile for the system prompt.
    Detailed facts (projects, experience, research, skills, goals) come from retrieval.
    """
    return (
        f"Owner: {settings.OWNER_NAME} — Final-year B.Tech CS (AI & ML) student at "
        "NITRA Technical Campus, Ghaziabad (AKTU), Co-founder of TriviLabs (trivilabs.in), "
        "and aspiring Reinforcement Learning & Multi-Agent Systems (MARL) PhD researcher.\n"
        "Assistant: Gwen — Shivam's personal AI digital twin.\n"
        "Links: Portfolio shivamprasad1001.in | GitHub github.com/shivamprasad1001 | Agency trivilabs.in"
    )


async def build_knowledge_context() -> str:
    """
    Returns the short core profile for startup state.
    Full knowledge is indexed for hybrid retrieval rather than stuffed into every prompt.
    """
    from backend.services.bm25 import get_bm25_index, reset_bm25_index

    reset_bm25_index()
    idx = get_bm25_index()
    logger.info(f"Indexed {len(idx.chunks)} local knowledge chunks for BM25 hybrid retrieval.")
    return get_core_profile()
