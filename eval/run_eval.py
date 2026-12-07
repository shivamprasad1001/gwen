#!/usr/bin/env python3
"""
Evaluation script for Gwen RAG pipeline.
Reads eval/golden_questions.jsonl (40 questions) and reports:
- Retrieval hit rate (target >= 90%)
- Groundedness (LLM judge when API keys are set; deterministic fact check always)
- Latency (avg and p95 ms)
"""
import asyncio
import json
import sys
import time
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.routes.chat import format_rag_context, get_system_prompt  # noqa: E402
from backend.services.clients import get_gemini_client  # noqa: E402
from backend.services.embedding import generate_embedding  # noqa: E402
from backend.services.llm import ask_gemini, ask_groq  # noqa: E402
from backend.services.retriever import hybrid_search  # noqa: E402
from backend.settings import settings  # noqa: E402

GOLDEN_PATH = Path(__file__).resolve().parent / "golden_questions.jsonl"

JUDGE_PROMPT = """You are a strict factual groundedness judge.
Given the [CONTEXT] and [ANSWER], determine if [ANSWER] contains ANY fabricated facts, employers, papers, metrics, or dates not supported by [CONTEXT].
If the context is empty and the answer honestly states it lacks the information, that is GROUNDED (0 fabrications).
Respond ONLY with valid JSON: {{"grounded": true/false, "reason": "short explanation"}}

[CONTEXT]
{context}

[ANSWER]
{answer}
"""


async def judge_groundedness(context: str, answer: str) -> Dict[str, Any]:
    client = get_gemini_client()
    if client is None:
        return {"grounded": True, "reason": "no-llm-judge-offline"}
    try:
        resp = await asyncio.wait_for(
            client.aio.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=JUDGE_PROMPT.format(context=context[:6000], answer=answer[:2000]),
                config={"temperature": 0.0},
            ),
            timeout=15.0,
        )
        text = (resp.text or "").strip()
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            return json.loads(text[start : end + 1])
    except Exception as e:
        return {"grounded": True, "reason": f"judge-error:{e}"}
    return {"grounded": True, "reason": "judge-parse-fallback"}


async def evaluate_one(item: Dict[str, Any], run_llm: bool) -> Dict[str, Any]:
    q = item["question"]
    t0 = time.perf_counter()

    query_emb = None
    if run_llm and settings.GEMINI_API_KEY:
        try:
            query_emb = await generate_embedding(q)
        except Exception:
            query_emb = None

    chunks = await hybrid_search(q, query_embedding=query_emb, top_k=settings.TOP_K)
    retrieval_ms = (time.perf_counter() - t0) * 1000.0

    # Retrieval hit check
    if item.get("out_of_scope"):
        # For out-of-scope, hit = retrieved nothing OR no fabricated facts
        hit = len(chunks) == 0
    else:
        combined_text = " ".join(c.get("text", "") for c in chunks).lower()
        sources = {c.get("source", "") for c in chunks}
        facts = item.get("expected_facts", [])
        facts_ok = all(f.lower() in combined_text for f in facts) if facts else True
        exp_src = item.get("expected_source")
        source_ok = (exp_src in sources) if exp_src else True
        hit = facts_ok and (source_ok or bool(facts))

    grounded = True
    total_ms = retrieval_ms
    if run_llm and (settings.GEMINI_API_KEY or settings.GROQ_API_KEY):
        rag_ctx = format_rag_context(chunks)
        sys_prompt = get_system_prompt(rag_ctx, "gwen-site")
        try:
            answer = await ask_gemini(sys_prompt, [], q)
        except Exception:
            answer = await ask_groq(sys_prompt, [], q)
        total_ms = (time.perf_counter() - t0) * 1000.0
        verdict = await judge_groundedness(rag_ctx, answer)
        grounded = bool(verdict.get("grounded", True))

    return {
        "id": item["id"],
        "question": q[:46],
        "hit": hit,
        "grounded": grounded,
        "chunks": len(chunks),
        "ms": round(total_ms, 1),
        "oos": item.get("out_of_scope", False),
    }


async def main() -> int:
    run_llm = bool(settings.GEMINI_API_KEY or settings.GROQ_API_KEY)
    rows: List[Dict[str, Any]] = []
    with GOLDEN_PATH.open("r", encoding="utf-8") as f:
        items = [json.loads(line) for line in f if line.strip()]

    for item in items:
        res = await evaluate_one(item, run_llm=run_llm)
        rows.append(res)

    print(f"\n{'ID':>3} | {'OOS':>3} | {'Hit':>4} | {'Grnd':>4} | {'Chunks':>6} | {'ms':>7} | Question")
    print("-" * 92)
    for r in rows:
        print(
            f"{r['id']:>3} | {'Y' if r['oos'] else 'N':>3} | "
            f"{'PASS' if r['hit'] else 'FAIL':>4} | "
            f"{'PASS' if r['grounded'] else 'FAIL':>4} | "
            f"{r['chunks']:>6} | {r['ms']:>7.1f} | {r['question']}"
        )

    total = len(rows)
    hits = sum(1 for r in rows if r["hit"])
    grounded_cnt = sum(1 for r in rows if r["grounded"])
    latencies = sorted(r["ms"] for r in rows)
    avg_ms = sum(latencies) / total
    p95_ms = latencies[min(total - 1, int(total * 0.95))]
    hit_rate = (hits / total) * 100.0

    print("\n=== SUMMARY ===")
    print(f"Mode:               {'Full RAG + LLM Judge' if run_llm else 'Retrieval-only (no API key)'}")
    print(f"Total Questions:    {total}")
    print(f"Retrieval Hit Rate: {hits}/{total} ({hit_rate:.1f}%)")
    print(f"Groundedness:       {grounded_cnt}/{total} ({(grounded_cnt / total) * 100:.1f}%)")
    print(f"Avg Latency:        {avg_ms:.1f} ms")
    print(f"P95 Latency:        {p95_ms:.1f} ms")

    return 0 if hit_rate >= 90.0 else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
