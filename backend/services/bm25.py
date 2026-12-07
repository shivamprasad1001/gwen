import math
import re
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List

from backend.services.chunker import load_local_chunks
from backend.settings import settings

_TOKEN_RE = re.compile(r"[a-zA-Z0-9]+")

_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "been", "by", "did", "do",
    "does", "for", "from", "had", "has", "have", "he", "her", "his", "how",
    "i", "in", "is", "it", "its", "me", "my", "of", "on", "or", "our", "s",
    "she", "that", "the", "their", "them", "they", "this", "to", "us", "was",
    "we", "were", "what", "when", "where", "which", "who", "why", "will",
    "with", "you", "your", "right", "now", "exact", "shivam", "prasad",
}


def tokenize(text: str) -> List[str]:
    return [
        t.lower()
        for t in _TOKEN_RE.findall(text)
        if t.lower() not in _STOPWORDS and len(t) > 1
    ]


class BM25Index:
    """Lightweight pure-Python BM25Okapi index over knowledge chunks."""

    def __init__(self, chunks: List[Dict[str, Any]], k1: float = 1.5, b: float = 0.75):
        self.chunks = chunks
        self.k1 = k1
        self.b = b
        self.doc_tokens: List[List[str]] = [tokenize(c["text"]) for c in chunks]
        self.doc_freqs: List[Counter] = [Counter(toks) for toks in self.doc_tokens]
        self.doc_lens: List[int] = [len(toks) for toks in self.doc_tokens]
        self.avgdl: float = (
            sum(self.doc_lens) / len(self.doc_lens) if self.doc_lens else 1.0
        )
        self.idf: Dict[str, float] = {}
        self._build_idf()

    def _build_idf(self) -> None:
        n_docs = len(self.chunks)
        if n_docs == 0:
            return
        df: Counter = Counter()
        for freqs in self.doc_freqs:
            for term in freqs:
                df[term] += 1
        for term, freq in df.items():
            self.idf[term] = math.log(1.0 + (n_docs - freq + 0.5) / (freq + 0.5))

    def search(self, query: str, top_k: int = 20) -> List[Dict[str, Any]]:
        if not self.chunks:
            return []
        q_tokens = tokenize(query)
        if not q_tokens:
            return []

        scored: List[tuple[int, float]] = []
        for idx, freqs in enumerate(self.doc_freqs):
            dl = self.doc_lens[idx]
            source_stem = self.chunks[idx].get("metadata", {}).get("source", "").rsplit(".", 1)[0].lower()
            score = 0.0
            for term in q_tokens:
                if term == source_stem:
                    score += 3.0
                if term not in freqs:
                    continue
                tf = freqs[term]
                idf = self.idf.get(term, 0.0)
                denom = tf + self.k1 * (1.0 - self.b + self.b * (dl / self.avgdl))
                score += idf * ((tf * (self.k1 + 1.0)) / denom)
            if score > 0.0:
                scored.append((idx, score))

        scored.sort(key=lambda x: x[1], reverse=True)
        results: List[Dict[str, Any]] = []
        for idx, score in scored[:top_k]:
            chunk = self.chunks[idx]
            meta = chunk.get("metadata", {})
            results.append({
                "id": chunk.get("id", ""),
                "text": chunk.get("text", ""),
                "source": meta.get("source", "unknown"),
                "section": meta.get("section", ""),
                "bm25_score": float(score),
                "score": float(score),
            })
        return results


_bm25_index: BM25Index | None = None


def get_bm25_index() -> BM25Index:
    global _bm25_index
    if _bm25_index is None:
        data_dir = Path(__file__).resolve().parent.parent / settings.DATA_FOLDER.rstrip("/")
        if not data_dir.exists():
            data_dir = Path(settings.DATA_FOLDER)
        chunks = load_local_chunks(data_dir)
        _bm25_index = BM25Index(chunks)
    return _bm25_index


def reset_bm25_index() -> None:
    global _bm25_index
    _bm25_index = None
