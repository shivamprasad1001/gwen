import asyncio
import hashlib
import logging
import time
from typing import Any, Dict, List, Optional, Tuple

from backend.services.bm25 import get_bm25_index, tokenize
from backend.services.clients import get_pinecone_index
from backend.settings import settings

logger = logging.getLogger(__name__)


def _chunk_dedup_key(chunk: Dict[str, Any]) -> str:
    text = " ".join(chunk.get("text", "").split()).strip().lower()
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


async def pinecone_search(
    query_embedding: Optional[List[float]],
    top_k: int = 20,
) -> List[Dict[str, Any]]:
    """
    Query Pinecone asynchronously for relevant knowledge chunks.
    Returns a list of chunk dicts or [] on failure.
    """
    if not query_embedding:
        return []

    index = get_pinecone_index()
    if index is None:
        logger.warning("Pinecone index not initialized; skipping dense search.")
        return []

    try:
        query_response = await asyncio.wait_for(
            asyncio.to_thread(
                index.query,
                vector=query_embedding,
                top_k=top_k,
                include_metadata=True,
                namespace=settings.PINECONE_NAMESPACE,
            ),
            timeout=settings.PINECONE_TIMEOUT_SECONDS,
        )

        matches = query_response.get("matches", [])
        if not matches:
            return []

        chunks: List[Dict[str, Any]] = []
        for match in matches:
            metadata = match.get("metadata", {}) or {}
            text = metadata.get("text", "")
            if text:
                chunks.append({
                    "id": match.get("id", ""),
                    "text": text,
                    "source": metadata.get("source", "unknown"),
                    "section": metadata.get("section", ""),
                    "dense_score": float(match.get("score", 0.0)),
                    "score": float(match.get("score", 0.0)),
                })
        return chunks
    except asyncio.TimeoutError:
        logger.error(f"Pinecone search timed out after {settings.PINECONE_TIMEOUT_SECONDS}s")
        return []
    except Exception as e:
        logger.error(f"Pinecone search error: {e}")
        return []


def reciprocal_rank_fusion(
    dense_results: List[Dict[str, Any]],
    bm25_results: List[Dict[str, Any]],
    k: int = 60,
    max_candidates: int = 20,
) -> List[Dict[str, Any]]:
    """Merge dense and keyword results using Reciprocal Rank Fusion (RRF)."""
    fused: Dict[str, Dict[str, Any]] = {}

    for rank, item in enumerate(dense_results, start=1):
        key = _chunk_dedup_key(item)
        entry = fused.setdefault(key, {**item, "rrf_score": 0.0})
        entry["rrf_score"] += 1.0 / (k + rank)
        entry["dense_score"] = max(entry.get("dense_score", 0.0), item.get("dense_score", 0.0))

    for rank, item in enumerate(bm25_results, start=1):
        key = _chunk_dedup_key(item)
        entry = fused.setdefault(key, {**item, "rrf_score": 0.0})
        entry["rrf_score"] += 1.0 / (k + rank)
        entry["bm25_score"] = max(entry.get("bm25_score", 0.0), item.get("bm25_score", 0.0))

    merged = list(fused.values())
    merged.sort(key=lambda x: x["rrf_score"], reverse=True)
    return merged[:max_candidates]


def rerank_candidates(
    query: str,
    candidates: List[Dict[str, Any]],
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """
    Rerank top-20 RRF candidates down to top_k using lexical coverage,
    section title match, dense similarity, and RRF rank.
    """
    if not candidates:
        return []

    q_tokens = set(tokenize(query))
    max_rrf = max(c.get("rrf_score", 0.0) for c in candidates) or 1.0

    reranked: List[Dict[str, Any]] = []
    for cand in candidates:
        text_tokens = set(tokenize(cand.get("text", "")))
        section_tokens = set(tokenize(cand.get("section", "")))

        overlap = len(q_tokens & text_tokens) / max(1, len(q_tokens))
        section_overlap = len(q_tokens & section_tokens) / max(1, len(q_tokens))
        norm_rrf = cand.get("rrf_score", 0.0) / max_rrf
        dense = cand.get("dense_score", 0.0)

        final_score = (
            0.45 * norm_rrf
            + 0.25 * overlap
            + 0.15 * section_overlap
            + 0.15 * dense
        )
        reranked.append({**cand, "score": round(float(final_score), 4)})

    reranked.sort(key=lambda x: x["score"], reverse=True)
    return reranked[:top_k]


async def hybrid_search_with_metrics(
    query_text: str,
    query_embedding: Optional[List[float]] = None,
    top_k: int = 5,
) -> Tuple[List[Dict[str, Any]], Dict[str, float]]:
    """
    Hybrid retrieval returning (chunks, {"retrieve_ms": ..., "rerank_ms": ...}).
    """
    candidates_k = settings.RETRIEVAL_CANDIDATES

    t_ret = time.perf_counter()
    dense_task = pinecone_search(query_embedding, top_k=candidates_k)
    bm25_task = asyncio.to_thread(get_bm25_index().search, query_text, candidates_k)

    dense_results, bm25_results = await asyncio.gather(dense_task, bm25_task)
    retrieve_ms = (time.perf_counter() - t_ret) * 1000.0

    max_dense = max((r.get("dense_score", 0.0) for r in dense_results), default=0.0)
    max_bm25 = max((r.get("bm25_score", 0.0) for r in bm25_results), default=0.0)

    dense_ok = max_dense >= settings.RETRIEVAL_MIN_SCORE
    bm25_ok = max_bm25 >= settings.BM25_MIN_SCORE

    if not dense_ok and not bm25_ok:
        logger.info(
            f"Retrieval below threshold (dense={max_dense:.3f}, bm25={max_bm25:.3f}); "
            "returning empty context."
        )
        return [], {"retrieve_ms": retrieve_ms, "rerank_ms": 0.0}

    filtered_dense = (
        [r for r in dense_results if r.get("dense_score", 0.0) >= settings.RETRIEVAL_MIN_SCORE * 0.75]
        if dense_ok
        else []
    )
    filtered_bm25 = bm25_results if bm25_ok else []

    t_rerank = time.perf_counter()
    merged = reciprocal_rank_fusion(
        filtered_dense,
        filtered_bm25,
        max_candidates=candidates_k,
    )
    reranked = rerank_candidates(query_text, merged, top_k=top_k)
    rerank_ms = (time.perf_counter() - t_rerank) * 1000.0
    return reranked, {"retrieve_ms": retrieve_ms, "rerank_ms": rerank_ms}


async def hybrid_search(
    query_text: str,
    query_embedding: Optional[List[float]] = None,
    top_k: int = 5,
) -> List[Dict[str, Any]]:
    """
    Hybrid retrieval: Dense (Pinecone top-20) + Keyword (BM25 top-20)
    -> Threshold check -> RRF -> Rerank top-20 down to top_k.
    Returns [] if no results pass the relevance threshold.
    """
    chunks, _ = await hybrid_search_with_metrics(
        query_text=query_text,
        query_embedding=query_embedding,
        top_k=top_k,
    )
    return chunks
