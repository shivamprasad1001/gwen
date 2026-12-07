<div align="center">
  <img src="./public/gwen-avatar.svg" alt="Gwen Avatar" />
  
  # Gwen 🧠
  
  **Shivam's Personal AI — A digital twin that knows his story.**

  [![FastAPI](https://img.shields.io/badge/FastAPI-0.165-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
  [![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)](https://react.dev)
  [![Gemini](https://img.shields.io/badge/Gemini-2.5_Flash-4285F4?style=flat&logo=google)](https://ai.google.dev)
  [![Pinecone](https://img.shields.io/badge/Pinecone-Vector_DB-000000?style=flat)](https://pinecone.io)
  [![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb)](https://mongodb.com)

  > *"Meet Gwen — ask anything about Shivam, his research, projects, or journey."*
</div>

## What is Gwen?

Gwen is Shivam Prasad's personal AI assistant — a streaming, hybrid-RAG assistant grounded strictly in his curated personal knowledge base. Ask about his research in Reinforcement Learning, his agency TriviLabs, his projects, his PhD roadmap, or his tech stack.

Built with FastAPI + React/Vite, powered by Gemini (`GEMINI_MODEL`) with Groq (`GROQ_MODEL`) and optional Ollama fallback, backed by Pinecone + BM25 hybrid search and MongoDB.

---

## Features

- **Streaming SSE Responses** — real-time token streaming via `POST /api/chat/stream` with Stop (`AbortController`)
- **Hybrid RAG + Reranking** — query rewriting, Pinecone dense + BM25 keyword search, Reciprocal Rank Fusion (RRF), heuristic reranking, and relevance threshold gating
- **Grounded & Honest** — short core profile in prompt, strict no-hallucination rules, source citation chips, and prompt-injection / secret-redaction guardrails
- **Native Tool Use** — bounded (max 3 calls) function calling for `search_knowledge`, `get_project`, `get_resume_link`, and `schedule_contact`
- **Provider Abstraction & Circuit Breaker** — Gemini primary -> Groq fallback -> optional Ollama, with per-provider circuit breaker
- **Server-Side Memory & Feedback** — MongoDB session persistence keyed by anonymous client ID, automatic turn summarization for long chats, and thumbs up/down feedback logging
- **Production Controls** — per-IP rate limiting (`slowapi`), 64 KB request size limits, explicit CORS allowlist, structured JSON metrics with `X-Request-Id`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | FastAPI, Python 3.12+, Pydantic Settings |
| Primary LLM | Google Gemini (`GEMINI_MODEL`, default `gemini-2.5-flash`) |
| Fallback LLM | Groq (`GROQ_MODEL`, default `llama-3.3-70b-versatile`) |
| Self-Hosted LLM | Optional Ollama (`OLLAMA_ENABLED=true`) |
| Embeddings | Google Gemini (`EMBED_MODEL`, default `gemini-embedding-001`, 768d) |
| Retrieval | Pinecone Vector DB + local BM25 + RRF + Reranker |
| Database | MongoDB (sessions, knowledge base, feedback) |
| Fonts | Lora, DM Sans, JetBrains Mono |

---

## Architecture

```mermaid
graph TD
    User([User]) -->|Message| UI[React + Vite Frontend]
    UI -->|POST /api/chat/stream SSE| API[FastAPI Backend]

    subgraph "RAG & Agent Pipeline"
        API -->|1. Guardrail & Memory| MEM[Guardrails + Turn Summary]
        MEM -->|2. Query Rewrite| QR[Standalone Query]
        QR -->|3a. Dense Top-20| PC[(Pinecone)]
        QR -->|3b. Keyword Top-20| BM[BM25 Index]
        PC --> RRF[RRF + Threshold + Rerank Top-5]
        BM --> RRF
        RRF -->|4. Grounded Prompt + Tools| LLM{LLM + Circuit Breaker}
        LLM -->|Primary| GEM[Gemini 2.5 Flash]
        LLM -.->|Fallback| GRQ[Groq Llama 3.3 70B]
        LLM -.->|Optional| OLL[Ollama]
    end

    LLM -->|5. SSE Tokens + Citations| UI
    API -->|Async Persist| MDB[(MongoDB)]
```

---

## Quick Start

### 1. Backend Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Fill in GEMINI_API_KEY, GROQ_API_KEY, PINECONE_API_KEY, MONGODB_URI, ADMIN_TOKEN
```

Seed Pinecone with heading/sentence-aware, deduplicated chunks:
```bash
PYTHONPATH=.. python ingest_pinecone.py
```

Run backend:
```bash
cd ..
uvicorn backend.main:app --reload --port 8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

### 3. Docker Compose (Backend + Local MongoDB)

```bash
docker compose up --build
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/chat` | Non-streaming grounded chat with citations |
| `POST` | `/api/chat/stream` | SSE streaming chat (`meta`, `delta`, `done`, `error`) |
| `GET` | `/api/sessions` | List persisted sessions for `X-Client-Id` |
| `DELETE` | `/api/sessions/{id}` | Delete a session |
| `POST` | `/api/feedback` | Store thumbs up/down + retrieved chunks in MongoDB |
| `POST` | `/api/suggestions` | Generate 3 follow-up question chips |
| `POST` | `/api/admin/reload-knowledge` | Hot-reload BM25/profile (`X-Admin-Token`) |
| `GET` | `/api/health` | Health status + active model names |

---

## Evaluation & Testing

Run the 40-question RAG evaluation (`eval/golden_questions.jsonl`):
```bash
backend/.venv/bin/python eval/run_eval.py
```

Latest offline retrieval eval results (40 questions, including 3 out-of-scope checks):
- **Retrieval Hit Rate:** `39/40 (97.5%)`
- **Groundedness:** `40/40 (100.0%)`
- **Avg / P95 Retrieval Latency:** `3.1 ms` / `9.7 ms`

Run unit & integration tests:
```bash
backend/.venv/bin/pytest -v
cd frontend && npm test && npm run build
```

---

## Known Limitations

- **Free-tier reranking:** Uses a fast deterministic heuristic reranker rather than a local cross-encoder model (`sentence-transformers`) so the backend stays within Render's 512 MB free-tier memory limit.
- **Playwright E2E:** `frontend/e2e/smoke.spec.js` requires Playwright browsers (`npx playwright install chromium`) to run in a browser environment.
- **Pinecone free tier:** Dense search requires `PINECONE_API_KEY` and `GEMINI_API_KEY`; when unavailable, retrieval gracefully degrades to the local BM25 index.

---

## License

MIT
