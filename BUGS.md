# Confirmed Bugs & Issues (Phase 0 Audit)

This document lists issues confirmed by reading and running the codebase prior to the Phase 1–4 upgrades.

## 1. Frontend: First message lost in a new chat (stale closure)
- **Where:** `frontend/src/App.jsx` (`handleSend`), `frontend/src/hooks/useChat.js` (`sendMessage`)
- **Issue:** `App.handleSend` calls `activeId = createSession()` and passes `activeId` as the second argument to `sendMessage(text, activeId)`. However, `useChat.sendMessage` only accepts `(text)` and reads `currentSessionId` from its closure. On a fresh chat (`currentSessionId === null`), `targetId` is `null`, so `updateSessionMessages(null, ...)` never matches any session and the first user message + reply are lost.

## 2. Backend: Blocking synchronous SDK calls in `async` routes
- **Where:** `backend/services/embedding.py`, `backend/services/llm.py`, `backend/services/retriever.py`, `backend/routes/suggestions.py`, `backend/routes/health.py`
- **Issue:** `client.models.embed_content`, `client.models.generate_content`, `pinecone_index.query`, and `pinecone_index.describe_index_stats` are synchronous calls executed directly inside `async def` functions without `client.aio`, `asyncio.to_thread`, or timeouts. This blocks the FastAPI event loop under concurrent load or slow upstream responses.

## 3. Hardcoded / retired model names & stale docs
- **Where:** `backend/services/llm.py`, `backend/routes/suggestions.py`, `backend/services/embedding.py`, `backend/ingest_pinecone.py`, `backend/settings.py`, `README.md`
- **Issue:** Model names are hardcoded across files and inconsistent: `chat` uses `gemini-2.0-flash` (while its docstring says `1.5 Flash`), `suggestions.py` uses retired `gemini-1.5-flash`, `Groq` uses hardcoded `llama-3.3-70b-versatile`, embeddings hardcode `gemini-embedding-001`, and `README.md` (badges, tech stack, mermaid diagram) still references `Gemini 1.5 Flash` and `text-embedding-004`. None are centralized in `settings.py`.

## 4. Error strings fed to the LLM as RAG context
- **Where:** `backend/services/retriever.py`
- **Issue:** On failure, `pinecone_search` returns `"Error retrieving knowledge from Pinecone."`, and on empty results it returns `"No relevant information found in the knowledge base."`. `chat.py` injects this string directly into `[RETRIEVED CONTEXT]` in the system prompt, causing the LLM to treat an error message as retrieved context.

## 5. Import-time crashes & unguarded client initialization
- **Where:** `backend/services/embedding.py`, `backend/ingest_pinecone.py`, `backend/routes/suggestions.py`
- **Issue:** `embedding.py` instantiates `genai.Client(api_key=settings.GEMINI_API_KEY)` at module import time, which raises if `GEMINI_API_KEY` is missing. `suggestions.py` imports `client` directly from `llm.py`, which is `None` when the key is missing, causing `AttributeError` at request time.

## 6. Unsafe CORS configuration
- **Where:** `backend/main.py`
- **Issue:** When `ALLOWED_ORIGINS` is `"*"` or unset, `main.py` sets `allow_origin_regex = "https?://.*"` combined with `allow_credentials=True`, allowing any origin to make credentialed cross-origin requests.

## 7. Fake client-side API key security & missing input validation / rate limiting
- **Where:** `frontend/src/api/client.js`, `backend/routes/chat.py`, `backend/models.py`
- **Issue:** `VITE_GWEN_API_KEY` is bundled into the public frontend JavaScript and provides no real security. Meanwhile, the backend has no per-IP rate limiting, no request size limit, and `ChatRequest.history: List[dict]` accepts arbitrary roles, unlimited turns, and unlimited payload lengths.

## 8. Cold-start failures on Render
- **Where:** `frontend/src/api/client.js`, `backend/main.py`
- **Issue:** Axios uses a 30s timeout, which is shorter than typical Render free-tier cold starts (45–60s+), with no retry/backoff or "waking up" state. On the backend, the self-ping scheduler interval and enablement are hardcoded rather than configurable.

## 9. Dead / duplicate frontend components
- **Where:** `frontend/src/components/ChatWindow.jsx`, `frontend/src/components/InputBar.jsx`, `frontend/src/components/MessageBubble.jsx`
- **Issue:** These three files are unused duplicates of the active components in `components/Chat/` and `components/Input/`.

## 10. Code hygiene & environment issues
- **Where:** `backend/routes/suggestions.py`, `backend/routes/chat.py`, `backend/requirements.txt`, `backend/settings.py`
- **Issue:**
  - `suggestions.py` uses a bare `except:` clause.
  - `chat.py` uses deprecated `datetime.utcnow()` instead of timezone-aware `datetime.now(timezone.utc)`.
  - `backend/requirements.txt` has completely unpinned package versions.
  - `backend/settings.py` lacks startup validation and clear error reporting for missing/invalid environment variables.
  - `backend/.venv` targets Python 3.13 while the host `python3` is 3.14, so dependencies need a compatible environment.
