import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


def _estimate_tokens(text: str) -> int:
    """Approximate token count (~1.33 tokens per whitespace word)."""
    return max(1, int(len(text.split()) * 1.33))


def _split_sentences(text: str) -> List[str]:
    """Split text into sentences while preserving line-separated items."""
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    sentences: List[str] = []
    for line in lines:
        parts = re.split(r"(?<=[.!?])\s+", line)
        for p in parts:
            p = p.strip()
            if p:
                sentences.append(p)
    return sentences


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.lower()).strip("-")
    return slug[:40] or "root"


def _content_hash(text: str) -> str:
    normalized = " ".join(text.split()).strip().lower()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def _split_markdown_sections(text: str, default_section: str) -> List[Tuple[str, str]]:
    """Split markdown into (section_title, section_body) pairs by headings."""
    heading_re = re.compile(r"^(#{1,3})\s+(.+?)\s*$")
    sections: List[Tuple[str, str]] = []
    current_title = default_section
    current_lines: List[str] = []

    for line in text.splitlines():
        m = heading_re.match(line)
        if m:
            body = "\n".join(current_lines).strip()
            if body:
                sections.append((current_title, body))
            current_title = m.group(2).strip()
            current_lines = []
        else:
            if line.strip() == "---":
                continue
            current_lines.append(line)

    tail = "\n".join(current_lines).strip()
    if tail:
        sections.append((current_title, tail))

    return sections


def _pack_sentences(
    sentences: List[str],
    source: str,
    section: str,
    updated_at: str,
    target_tokens: int = 400,
    overlap_ratio: float = 0.15,
) -> List[Dict[str, Any]]:
    """Pack sentences into chunks of ~300-500 tokens with ~15% overlap."""
    chunks: List[Dict[str, Any]] = []
    if not sentences:
        return chunks

    overlap_tokens = max(20, int(target_tokens * overlap_ratio))
    idx = 0
    chunk_idx = 0

    while idx < len(sentences):
        current: List[str] = []
        tokens = 0
        start_idx = idx

        while idx < len(sentences):
            sent = sentences[idx]
            sent_tokens = _estimate_tokens(sent)
            if current and tokens + sent_tokens > target_tokens:
                break
            current.append(sent)
            tokens += sent_tokens
            idx += 1

        body = " ".join(current).strip()
        if body:
            enriched = f"[{source} | {section}]\n{body}"
            c_hash = _content_hash(enriched)
            stable_id = f"{_slugify(source)}::{_slugify(section)}::{chunk_idx}::{c_hash[:10]}"
            chunks.append({
                "id": stable_id,
                "text": enriched,
                "content_hash": c_hash,
                "metadata": {
                    "source": source,
                    "section": section,
                    "updated_at": updated_at,
                    "chunk_index": chunk_idx,
                    "content_hash": c_hash,
                    "type": "text",
                },
            })
            chunk_idx += 1

        if idx >= len(sentences):
            break

        # Step back for overlap, ensuring forward progress
        back_tokens = 0
        next_idx = idx
        while next_idx > start_idx + 1 and back_tokens < overlap_tokens:
            next_idx -= 1
            back_tokens += _estimate_tokens(sentences[next_idx])
        idx = next_idx if next_idx > start_idx else idx

    return chunks


def _merge_small_sections(
    sections: List[Tuple[str, str]],
    target_tokens: int,
) -> List[Tuple[str, str]]:
    """Merge consecutive tiny sections so small files stay coherent (~300-500 tokens)."""
    if not sections:
        return []
    merged: List[Tuple[str, str]] = []
    buf_title, buf_body = sections[0]
    for title, body in sections[1:]:
        combined_tokens = _estimate_tokens(buf_body) + _estimate_tokens(body)
        if combined_tokens <= target_tokens:
            buf_body = f"{buf_body}\n{title}: {body}"
        else:
            merged.append((buf_title, buf_body))
            buf_title, buf_body = title, body
    merged.append((buf_title, buf_body))
    return merged


def chunk_markdown(
    text: str,
    source: str,
    updated_at: Optional[str] = None,
    target_tokens: int = 400,
    overlap_ratio: float = 0.15,
) -> List[Dict[str, Any]]:
    """Chunk a markdown document by headings and sentences with overlap."""
    ts = updated_at or datetime.now(timezone.utc).isoformat()
    sections = _split_markdown_sections(text, default_section=source.replace(".md", ""))
    sections = _merge_small_sections(sections, target_tokens=target_tokens)
    all_chunks: List[Dict[str, Any]] = []

    for section_title, body in sections:
        sentences = _split_sentences(body)
        section_chunks = _pack_sentences(
            sentences,
            source=source,
            section=section_title,
            updated_at=ts,
            target_tokens=target_tokens,
            overlap_ratio=overlap_ratio,
        )
        all_chunks.extend(section_chunks)

    return all_chunks


def flatten_json_sections(data: Any, source: str) -> List[Tuple[str, str]]:
    """Convert a JSON object into (section, text) pairs."""
    if isinstance(data, dict):
        sections: List[Tuple[str, str]] = []
        for key, value in data.items():
            lines = _flatten_value(value, prefix=str(key))
            sections.append((str(key), "\n".join(lines)))
        return sections
    lines = _flatten_value(data, prefix=source.replace(".json", ""))
    return [(source.replace(".json", ""), "\n".join(lines))]


def _flatten_value(obj: Any, prefix: str = "") -> List[str]:
    lines: List[str] = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            full = f"{prefix}.{k}" if prefix else str(k)
            lines.extend(_flatten_value(v, full))
    elif isinstance(obj, list):
        if all(not isinstance(item, (dict, list)) for item in obj):
            joined = ", ".join(str(x) for x in obj)
            lines.append(f"{prefix}: {joined}")
        else:
            for item in obj:
                lines.extend(_flatten_value(item, prefix))
    else:
        lines.append(f"{prefix}: {obj}")
    return lines


def chunk_json(
    data: Any,
    source: str,
    updated_at: Optional[str] = None,
    target_tokens: int = 400,
    overlap_ratio: float = 0.15,
) -> List[Dict[str, Any]]:
    """Chunk a JSON document by top-level sections and sentences."""
    ts = updated_at or datetime.now(timezone.utc).isoformat()
    all_chunks: List[Dict[str, Any]] = []
    for section_title, body in flatten_json_sections(data, source):
        sentences = _split_sentences(body)
        all_chunks.extend(
            _pack_sentences(
                sentences,
                source=source,
                section=section_title,
                updated_at=ts,
                target_tokens=target_tokens,
                overlap_ratio=overlap_ratio,
            )
        )
    return all_chunks


def deduplicate_chunks(chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Remove duplicate chunks by content hash while preserving order."""
    seen: set[str] = set()
    unique: List[Dict[str, Any]] = []
    for chunk in chunks:
        c_hash = chunk.get("content_hash") or _content_hash(chunk.get("text", ""))
        if c_hash in seen:
            continue
        seen.add(c_hash)
        unique.append(chunk)
    return unique


def load_local_chunks(data_folder: Path) -> List[Dict[str, Any]]:
    """Load, chunk, and deduplicate all .md and .json files from data_folder."""
    if not data_folder.exists():
        return []

    raw_chunks: List[Dict[str, Any]] = []
    for file in sorted(data_folder.glob("*")):
        if not file.is_file():
            continue
        mtime = datetime.fromtimestamp(file.stat().st_mtime, tz=timezone.utc).isoformat()

        if file.suffix == ".md":
            text = file.read_text(encoding="utf-8")
            raw_chunks.extend(chunk_markdown(text, file.name, updated_at=mtime))
        elif file.suffix == ".json":
            data = json.loads(file.read_text(encoding="utf-8"))
            raw_chunks.extend(chunk_json(data, file.name, updated_at=mtime))

    return deduplicate_chunks(raw_chunks)
