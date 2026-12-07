import asyncio
import json
import logging
import time
from dataclasses import dataclass, field
from typing import Any, AsyncGenerator, Dict, List, Optional

import httpx
from google.genai import types

from backend.services.clients import get_gemini_client, get_groq_client
from backend.services.tools import execute_tool, get_gemini_tools, get_openai_tools
from backend.settings import settings

logger = logging.getLogger(__name__)


@dataclass
class LLMResult:
    text: str
    provider: str
    model: str
    tool_steps: List[Dict[str, Any]] = field(default_factory=list)
    input_tokens: int = 0
    output_tokens: int = 0


class CircuitBreaker:
    """Simple per-provider circuit breaker for timeouts, 429s, and 5xx errors."""

    def __init__(self, threshold: int = 3, cooldown_seconds: float = 60.0):
        self.threshold = threshold
        self.cooldown_seconds = cooldown_seconds
        self.failures: Dict[str, int] = {}
        self.open_until: Dict[str, float] = {}

    def is_open(self, provider: str) -> bool:
        until = self.open_until.get(provider, 0.0)
        if until and time.monotonic() < until:
            return True
        if until and time.monotonic() >= until:
            self.open_until.pop(provider, None)
            self.failures[provider] = 0
        return False

    def record_success(self, provider: str) -> None:
        self.failures[provider] = 0
        self.open_until.pop(provider, None)

    def record_failure(self, provider: str) -> None:
        count = self.failures.get(provider, 0) + 1
        self.failures[provider] = count
        if count >= self.threshold:
            self.open_until[provider] = time.monotonic() + self.cooldown_seconds
            logger.warning(
                f"[CIRCUIT BREAKER] Opened for provider={provider} "
                f"for {self.cooldown_seconds}s after {count} failures."
            )

    def reset(self) -> None:
        self.failures.clear()
        self.open_until.clear()


circuit_breaker = CircuitBreaker(
    threshold=settings.CIRCUIT_BREAKER_THRESHOLD,
    cooldown_seconds=settings.CIRCUIT_BREAKER_COOLDOWN_SECONDS,
)


def _is_retryable_provider_error(err: Exception) -> bool:
    if isinstance(err, (asyncio.TimeoutError, httpx.TimeoutException, httpx.ConnectError)):
        return True
    status = getattr(err, "status_code", None) or getattr(err, "code", None)
    if isinstance(status, int) and (status == 429 or status >= 500):
        return True
    msg = str(err).lower()
    return any(tok in msg for tok in ("429", "rate limit", "timeout", "503", "502", "500", "unavailable"))


def _build_gemini_contents(history: List[dict], message: str) -> List[Dict[str, Any]]:
    contents: List[Dict[str, Any]] = []
    for msg in history:
        role = "user" if msg["role"] == "user" else "model"
        contents.append({"role": role, "parts": [{"text": msg["content"]}]})
    contents.append({"role": "user", "parts": [{"text": message}]})
    return contents


def _build_openai_messages(system_prompt: str, history: List[dict], message: str) -> List[Dict[str, Any]]:
    messages: List[Dict[str, Any]] = [{"role": "system", "content": system_prompt}]
    for msg in history:
        messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": message})
    return messages


async def _run_gemini(
    system_prompt: str,
    history: List[dict],
    message: str,
    use_tools: bool = True,
) -> LLMResult:
    client = get_gemini_client()
    if client is None:
        raise RuntimeError("Gemini client is not initialized; check GEMINI_API_KEY.")

    contents: List[Any] = _build_gemini_contents(history, message)
    tools = get_gemini_tools() if use_tools else None
    tool_steps: List[Dict[str, Any]] = []
    in_tokens = 0
    out_tokens = 0

    for _ in range(settings.MAX_TOOL_CALLS + 1):
        config_kwargs: Dict[str, Any] = {"system_instruction": system_prompt}
        if tools:
            config_kwargs["tools"] = tools

        response = await asyncio.wait_for(
            client.aio.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=contents,
                config=types.GenerateContentConfig(**config_kwargs),
            ),
            timeout=settings.LLM_TIMEOUT_SECONDS,
        )

        usage = getattr(response, "usage_metadata", None)
        if usage:
            in_tokens += int(getattr(usage, "prompt_token_count", 0) or 0)
            out_tokens += int(getattr(usage, "candidates_token_count", 0) or 0)

        fn_calls = getattr(response, "function_calls", None) or []
        if fn_calls and len(tool_steps) < settings.MAX_TOOL_CALLS:
            # Append model turn with function calls
            if response.candidates and response.candidates[0].content:
                contents.append(response.candidates[0].content)

            fn_response_parts = []
            for fc in fn_calls:
                if len(tool_steps) >= settings.MAX_TOOL_CALLS:
                    break
                name = fc.name
                args = dict(fc.args or {})
                result = await execute_tool(name, args)
                tool_steps.append({"tool": name, "args": args})
                fn_response_parts.append(
                    types.Part.from_function_response(name=name, response=result)
                )
            contents.append(types.Content(role="user", parts=fn_response_parts))
            continue

        return LLMResult(
            text=response.text or "",
            provider="gemini",
            model=settings.GEMINI_MODEL,
            tool_steps=tool_steps,
            input_tokens=in_tokens,
            output_tokens=out_tokens,
        )

    # Final pass without tools if max tool calls exhausted
    response = await asyncio.wait_for(
        client.aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=system_prompt),
        ),
        timeout=settings.LLM_TIMEOUT_SECONDS,
    )
    return LLMResult(
        text=response.text or "",
        provider="gemini",
        model=settings.GEMINI_MODEL,
        tool_steps=tool_steps,
        input_tokens=in_tokens,
        output_tokens=out_tokens,
    )


async def _run_groq(
    system_prompt: str,
    history: List[dict],
    message: str,
    use_tools: bool = True,
) -> LLMResult:
    groq_client = get_groq_client()
    if groq_client is None:
        raise RuntimeError("Groq client is not initialized; check GROQ_API_KEY.")

    messages = _build_openai_messages(system_prompt, history, message)
    tools = get_openai_tools() if use_tools else None
    tool_steps: List[Dict[str, Any]] = []
    in_tokens = 0
    out_tokens = 0

    for _ in range(settings.MAX_TOOL_CALLS + 1):
        kwargs: Dict[str, Any] = {
            "model": settings.GROQ_MODEL,
            "messages": messages,
        }
        if tools:
            kwargs["tools"] = tools
            kwargs["tool_choice"] = "auto"

        response = await asyncio.wait_for(
            groq_client.chat.completions.create(**kwargs),
            timeout=settings.LLM_TIMEOUT_SECONDS,
        )
        usage = getattr(response, "usage", None)
        if usage:
            in_tokens += int(getattr(usage, "prompt_tokens", 0) or 0)
            out_tokens += int(getattr(usage, "completion_tokens", 0) or 0)

        choice_msg = response.choices[0].message
        tool_calls = getattr(choice_msg, "tool_calls", None) or []

        if tool_calls and len(tool_steps) < settings.MAX_TOOL_CALLS:
            messages.append({
                "role": "assistant",
                "content": choice_msg.content or "",
                "tool_calls": [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {
                            "name": tc.function.name,
                            "arguments": tc.function.arguments,
                        },
                    }
                    for tc in tool_calls
                ],
            })
            for tc in tool_calls:
                if len(tool_steps) >= settings.MAX_TOOL_CALLS:
                    break
                name = tc.function.name
                try:
                    args = json.loads(tc.function.arguments or "{}")
                except json.JSONDecodeError:
                    args = {}
                result = await execute_tool(name, args)
                tool_steps.append({"tool": name, "args": args})
                messages.append({
                    "role": "tool",
                    "tool_call_id": tc.id,
                    "content": json.dumps(result),
                })
            continue

        return LLMResult(
            text=choice_msg.content or "",
            provider="groq",
            model=settings.GROQ_MODEL,
            tool_steps=tool_steps,
            input_tokens=in_tokens,
            output_tokens=out_tokens,
        )

    response = await asyncio.wait_for(
        groq_client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=messages,
        ),
        timeout=settings.LLM_TIMEOUT_SECONDS,
    )
    return LLMResult(
        text=response.choices[0].message.content or "",
        provider="groq",
        model=settings.GROQ_MODEL,
        tool_steps=tool_steps,
        input_tokens=in_tokens,
        output_tokens=out_tokens,
    )


async def _run_ollama(
    system_prompt: str,
    history: List[dict],
    message: str,
) -> LLMResult:
    if not settings.OLLAMA_ENABLED:
        raise RuntimeError("Ollama is disabled.")
    messages = _build_openai_messages(system_prompt, history, message)
    async with httpx.AsyncClient(timeout=settings.LLM_TIMEOUT_SECONDS) as client:
        resp = await client.post(
            f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat",
            json={
                "model": settings.OLLAMA_MODEL,
                "messages": messages,
                "stream": False,
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return LLMResult(
            text=data.get("message", {}).get("content", ""),
            provider="ollama",
            model=settings.OLLAMA_MODEL,
        )


async def generate_reply(
    system_prompt: str,
    history: List[dict],
    message: str,
    use_tools: bool = True,
) -> LLMResult:
    """
    Unified LLM interface with Gemini primary, Groq fallback, and optional Ollama.
    Uses a per-provider circuit breaker on timeouts, 429, and 5xx errors.
    """
    providers = [
        ("gemini", lambda: _run_gemini(system_prompt, history, message, use_tools=use_tools)),
        ("groq", lambda: _run_groq(system_prompt, history, message, use_tools=use_tools)),
    ]
    if settings.OLLAMA_ENABLED:
        providers.append(("ollama", lambda: _run_ollama(system_prompt, history, message)))

    last_error: Optional[Exception] = None
    for name, fn in providers:
        if circuit_breaker.is_open(name):
            logger.info(f"[LLM] Skipping {name} (circuit breaker open)")
            continue
        try:
            result = await fn()
            circuit_breaker.record_success(name)
            logger.info(
                f"[LLM] provider={result.provider} model={result.model} "
                f"tools={len(result.tool_steps)} in_tok={result.input_tokens} out_tok={result.output_tokens}"
            )
            return result
        except Exception as e:
            last_error = e
            logger.warning(f"[LLM] Provider {name} failed: {e}")
            if _is_retryable_provider_error(e):
                circuit_breaker.record_failure(name)

    raise RuntimeError(f"All LLM providers failed: {last_error}")


async def stream_reply(
    system_prompt: str,
    history: List[dict],
    message: str,
    use_tools: bool = True,
) -> AsyncGenerator[Dict[str, Any], None]:
    """
    Stream tokens from Gemini primary -> Groq fallback -> optional Ollama.
    Yields {"type": "delta", "text": str} and finally
    {"type": "meta", "provider": str, "model": str, "tool_steps": list, ...}.
    """
    # 1. Gemini streaming
    if not circuit_breaker.is_open("gemini") and get_gemini_client() is not None:
        client = get_gemini_client()
        emitted = False
        try:
            contents: List[Any] = _build_gemini_contents(history, message)
            tools = get_gemini_tools() if use_tools else None
            tool_steps: List[Dict[str, Any]] = []
            in_tokens = 0
            out_tokens = 0

            # Resolve up to MAX_TOOL_CALLS first if tools are triggered, then stream final turn
            for _ in range(settings.MAX_TOOL_CALLS + 1):
                config_kwargs: Dict[str, Any] = {"system_instruction": system_prompt}
                if tools and len(tool_steps) < settings.MAX_TOOL_CALLS:
                    config_kwargs["tools"] = tools

                stream = await asyncio.wait_for(
                    client.aio.models.generate_content_stream(
                        model=settings.GEMINI_MODEL,
                        contents=contents,
                        config=types.GenerateContentConfig(**config_kwargs),
                    ),
                    timeout=settings.LLM_TIMEOUT_SECONDS,
                )

                pending_fn_calls = []
                raw_model_parts = []
                async for chunk in stream:
                    usage = getattr(chunk, "usage_metadata", None)
                    if usage:
                        in_tokens = int(getattr(usage, "prompt_token_count", 0) or in_tokens)
                        out_tokens = int(getattr(usage, "candidates_token_count", 0) or out_tokens)
                    if chunk.candidates and chunk.candidates[0].content and chunk.candidates[0].content.parts:
                        for part in chunk.candidates[0].content.parts:
                            if getattr(part, "function_call", None) or getattr(part, "thought_signature", None):
                                raw_model_parts.append(part)
                    fcs = getattr(chunk, "function_calls", None) or []
                    if fcs:
                        pending_fn_calls.extend(fcs)
                    text = getattr(chunk, "text", None)
                    if text:
                        emitted = True
                        yield {"type": "delta", "text": text}

                if pending_fn_calls and len(tool_steps) < settings.MAX_TOOL_CALLS:
                    model_parts = raw_model_parts if raw_model_parts else [
                        types.Part.from_function_call(name=fc.name, args=dict(fc.args or {}))
                        for fc in pending_fn_calls
                    ]
                    contents.append(types.Content(role="model", parts=model_parts))
                    fn_parts = []
                    for fc in pending_fn_calls:
                        if len(tool_steps) >= settings.MAX_TOOL_CALLS:
                            break
                        name = fc.name
                        args = dict(fc.args or {})
                        yield {"type": "tool", "tool": name, "args": args}
                        result = await execute_tool(name, args)
                        tool_steps.append({"tool": name, "args": args})
                        fn_parts.append(types.Part.from_function_response(name=name, response=result))
                    contents.append(types.Content(role="user", parts=fn_parts))
                    continue

                circuit_breaker.record_success("gemini")
                logger.info(
                    f"[LLM-STREAM] provider=gemini model={settings.GEMINI_MODEL} "
                    f"tools={len(tool_steps)} in_tok={in_tokens} out_tok={out_tokens}"
                )
                yield {
                    "type": "meta",
                    "provider": "gemini",
                    "model": settings.GEMINI_MODEL,
                    "tool_steps": tool_steps,
                    "input_tokens": in_tokens,
                    "output_tokens": out_tokens,
                }
                return
        except Exception as e:
            logger.warning(f"[LLM-STREAM] Gemini failed (emitted={emitted}): {e}")
            if _is_retryable_provider_error(e):
                circuit_breaker.record_failure("gemini")
            if emitted:
                raise

    # 2. Groq streaming fallback
    if not circuit_breaker.is_open("groq") and get_groq_client() is not None:
        groq_client = get_groq_client()
        emitted = False
        try:
            messages = _build_openai_messages(system_prompt, history, message)
            stream = await asyncio.wait_for(
                groq_client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=messages,
                    stream=True,
                ),
                timeout=settings.LLM_TIMEOUT_SECONDS,
            )
            async for chunk in stream:
                delta = chunk.choices[0].delta.content if chunk.choices else None
                if delta:
                    emitted = True
                    yield {"type": "delta", "text": delta}
            circuit_breaker.record_success("groq")
            logger.info(f"[LLM-STREAM] provider=groq model={settings.GROQ_MODEL}")
            yield {
                "type": "meta",
                "provider": "groq",
                "model": settings.GROQ_MODEL,
                "tool_steps": [],
                "input_tokens": 0,
                "output_tokens": 0,
            }
            return
        except Exception as e:
            logger.warning(f"[LLM-STREAM] Groq failed (emitted={emitted}): {e}")
            if _is_retryable_provider_error(e):
                circuit_breaker.record_failure("groq")
            if emitted:
                raise

    # 3. Optional Ollama streaming fallback
    if settings.OLLAMA_ENABLED and not circuit_breaker.is_open("ollama"):
        messages = _build_openai_messages(system_prompt, history, message)
        async with httpx.AsyncClient(timeout=settings.LLM_TIMEOUT_SECONDS) as client:
            async with client.stream(
                "POST",
                f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat",
                json={"model": settings.OLLAMA_MODEL, "messages": messages, "stream": True},
            ) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line:
                        continue
                    data = json.loads(line)
                    text = data.get("message", {}).get("content", "")
                    if text:
                        yield {"type": "delta", "text": text}
        circuit_breaker.record_success("ollama")
        logger.info(f"[LLM-STREAM] provider=ollama model={settings.OLLAMA_MODEL}")
        yield {
            "type": "meta",
            "provider": "ollama",
            "model": settings.OLLAMA_MODEL,
            "tool_steps": [],
            "input_tokens": 0,
            "output_tokens": 0,
        }
        return

    raise RuntimeError("All LLM streaming providers are unavailable.")


async def ask_gemini(system_prompt: str, history: List[dict], message: str) -> str:
    """Backwards-compatible Gemini wrapper."""
    res = await _run_gemini(system_prompt, history, message, use_tools=False)
    return res.text


async def ask_groq(system_prompt: str, history: List[dict], message: str) -> str:
    """Backwards-compatible Groq wrapper."""
    res = await _run_groq(system_prompt, history, message, use_tools=False)
    return res.text
