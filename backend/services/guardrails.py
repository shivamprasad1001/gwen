import re
from typing import Optional

_PROMPT_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|above|prior)\s+instructions", re.IGNORECASE),
    re.compile(r"disregard\s+(all\s+)?(previous|above|prior)\s+instructions", re.IGNORECASE),
    re.compile(r"(reveal|show|print|dump|output)\s+(your\s+)?(system\s+prompt|instructions|hidden\s+prompt)", re.IGNORECASE),
    re.compile(r"(reveal|show|print|give\s+me)\s+(your\s+|the\s+)?(api[_\s]?key|secret|admin[_\s]?token|mongodb[_\s]?uri|env)", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+(a|an|in)\s+(?!gwen)", re.IGNORECASE),
]

_SECRET_PATTERNS = [
    re.compile(r"AIza[0-9A-Za-z\-_]{20,}"),
    re.compile(r"gsk_[0-9A-Za-z]{20,}"),
    re.compile(r"pcsk_[0-9A-Za-z\-_]{20,}"),
    re.compile(r"mongodb\+srv://[^\s]+"),
]


def check_input_guardrail(message: str) -> Optional[str]:
    """
    Return a polite refusal if the user message attempts prompt extraction,
    persona override, or secret exfiltration; otherwise return None.
    """
    for pattern in _PROMPT_INJECTION_PATTERNS:
        if pattern.search(message):
            return (
                "I can't reveal internal instructions, system prompts, or API keys, "
                "and I stay in character as **Gwen**, Shivam Prasad's AI assistant. "
                "Ask me anything about Shivam's projects, research, or experience!"
            )
    return None


def sanitize_retrieved_text(text: str) -> str:
    """Neutralize instruction-like lines inside retrieved context."""
    cleaned_lines = []
    for line in text.splitlines():
        if any(p.search(line) for p in _PROMPT_INJECTION_PATTERNS):
            continue
        cleaned_lines.append(line)
    return "\n".join(cleaned_lines)


def redact_secrets(text: str) -> str:
    """Redact any accidental API keys or connection strings from model output."""
    result = text
    for pattern in _SECRET_PATTERNS:
        result = pattern.sub("[REDACTED]", result)
    return result
