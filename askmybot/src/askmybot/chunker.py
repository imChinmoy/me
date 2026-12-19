from __future__ import annotations

import re
import uuid
from dataclasses import dataclass
from pathlib import Path

SECTION_MAP = {
    "profile.md": "Profile",
    "experience.md": "Experience",
    "projects.md": "Projects",
    "skills_technical.md": "Skills",
    "skills_soft.md": "Skills",
}


@dataclass(frozen=True)
class KnowledgeChunk:
    id: str
    label: str
    section: str
    source_file: str
    text: str


def _deterministic_id(source_file: str, heading: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"askmybot://{source_file}#{heading}"))


def chunk_markdown_file(path: Path) -> list[KnowledgeChunk]:
    """Splits a markdown file by level-2 headings (`## `) into self-contained RAG chunks."""
    raw = path.read_text(encoding="utf-8").strip()
    if not raw:
        return []

    section = SECTION_MAP.get(path.name, "Profile")
    title_match = re.search(r"^#\s+(.+)$", raw, flags=re.MULTILINE)
    doc_title = title_match.group(1).strip() if title_match else path.stem

    parts = re.split(r"(?=^##\s+)", raw, flags=re.MULTILINE)
    chunks: list[KnowledgeChunk] = []

    for part in parts:
        block = part.strip()
        if not block:
            continue
        if not block.startswith("## "):
            # Skip bare document title header lines
            lines = [ln for ln in block.splitlines() if not ln.startswith("# ")]
            if not any(ln.strip() for ln in lines):
                continue
            heading = doc_title
            body = "\n".join(lines).strip()
        else:
            first_line, *rest = block.splitlines()
            heading = first_line.removeprefix("## ").strip()
            body = "\n".join(rest).strip()

        if not body:
            continue

        enriched_text = f"{doc_title} — {heading}\n{body}"
        chunks.append(
            KnowledgeChunk(
                id=_deterministic_id(path.name, heading),
                label=f"{path.name} · {heading}",
                section=section,
                source_file=path.name,
                text=enriched_text,
            )
        )

    return chunks


def load_all_chunks(knowledge_dir: Path) -> list[KnowledgeChunk]:
    """Loads and chunks all markdown files inside `knowledge_dir`."""
    if not knowledge_dir.exists():
        return []

    chunks: list[KnowledgeChunk] = []
    for md_path in sorted(knowledge_dir.glob("*.md")):
        chunks.extend(chunk_markdown_file(md_path))
    return chunks
