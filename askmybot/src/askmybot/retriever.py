from __future__ import annotations

import logging
import math
import re
from dataclasses import dataclass
from typing import Any

from fastembed import TextEmbedding
from qdrant_client import QdrantClient

from askmybot.chunker import KnowledgeChunk, load_all_chunks
from askmybot.config import settings

logger = logging.getLogger(__name__)

TOKEN_RE = re.compile(r"[a-z0-9\+\#\.]{2,}")
STOPWORDS = {
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
    "have", "has", "had", "about", "what", "when", "where", "which", "who",
    "how", "why", "can", "could", "tell", "give", "show", "does", "did",
    "you", "your", "him", "his", "chinmoy", "senapoti", "please", "into",
}


@dataclass
class RetrievedSource:
    id: str
    label: str
    section: str
    snippet: str
    text: str
    score: float


def _tokenize(text: str) -> set[str]:
    return {t for t in TOKEN_RE.findall(text.lower()) if t not in STOPWORDS}


def _make_snippet(text: str, max_len: int = 220) -> str:
    # Skip the header line for a cleaner citation snippet
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    body = " ".join(lines[1:]) if len(lines) > 1 else " ".join(lines)
    body = re.sub(r"^[-•]\s*", "", body).replace(" - ", " · ")
    if len(body) <= max_len:
        return body
    return body[: max_len - 1].rsplit(" ", 1)[0] + "…"


class HybridRetriever:
    """
    Hybrid RAG retriever:
      1. Primary: Dense vector search via FastEmbed (`bge-small-en-v1.5`) + Qdrant Cloud,
         lightly re-ranked with exact keyword overlap so project/company names stay pinned #1.
      2. Fallback: Local lexical/TF scoring over markdown chunks if Qdrant is unavailable.
    """

    def __init__(self) -> None:
        self._embedder: TextEmbedding | None = None
        self._qdrant: QdrantClient | None = None
        self._local_chunks: list[KnowledgeChunk] = load_all_chunks(settings.knowledge_dir)
        self.qdrant_ready: bool = False
        self.collection_points: int = 0

        if settings.qdrant_url and settings.qdrant_api_key:
            try:
                self._qdrant = QdrantClient(
                    url=settings.qdrant_url,
                    api_key=settings.qdrant_api_key,
                    timeout=10,
                )
                self._check_collection()
            except Exception as exc:
                logger.warning("Qdrant initialization failed; using local fallback: %s", exc)
                self._qdrant = None

    def _get_embedder(self) -> TextEmbedding:
        if self._embedder is None:
            self._embedder = TextEmbedding(model_name=settings.embedding_model)
        return self._embedder

    def _check_collection(self) -> None:
        if self._qdrant is None:
            self.qdrant_ready = False
            self.collection_points = 0
            return
        try:
            exists = self._qdrant.collection_exists(settings.qdrant_collection)
            if not exists:
                self.qdrant_ready = False
                self.collection_points = 0
                return
            info = self._qdrant.get_collection(settings.qdrant_collection)
            count = int(info.points_count or 0)
            self.collection_points = count
            self.qdrant_ready = count > 0
        except Exception as exc:
            logger.warning("Unable to inspect Qdrant collection: %s", exc)
            self.qdrant_ready = False
            self.collection_points = 0

    def refresh_status(self) -> dict[str, Any]:
        self._check_collection()
        return {
            "qdrant_connected": self._qdrant is not None and self.qdrant_ready,
            "collection": settings.qdrant_collection,
            "collection_points": self.collection_points,
            "local_chunks": len(self._local_chunks),
        }

    def retrieve(self, query: str, top_k: int = 4) -> tuple[list[RetrievedSource], str]:
        """Returns `(sources, retrieval_backend)` where backend is `'qdrant-hybrid'` or `'local-lexical'`."""
        top_k = max(1, min(top_k, 8))
        query_tokens = _tokenize(query)

        if self._qdrant is not None and self.qdrant_ready:
            try:
                embedder = self._get_embedder()
                vector = next(embedder.embed([query])).tolist()
                candidate_limit = max(top_k * 2, 8)
                response = self._qdrant.query_points(
                    collection_name=settings.qdrant_collection,
                    query=vector,
                    limit=candidate_limit,
                    with_payload=True,
                )

                ranked: list[RetrievedSource] = []
                for pt in response.points:
                    payload = pt.payload or {}
                    text = str(payload.get("text", ""))
                    if not text:
                        continue
                    dense_score = float(pt.score)
                    doc_tokens = _tokenize(f"{payload.get('label', '')} {text}")
                    overlap = (
                        len(query_tokens & doc_tokens) / max(len(query_tokens), 1)
                        if query_tokens
                        else 0.0
                    )
                    # Blend dense semantic score with light exact-term boost
                    hybrid_score = min(0.99, round(dense_score * 0.82 + overlap * 0.25, 4))
                    ranked.append(
                        RetrievedSource(
                            id=str(pt.id),
                            label=str(payload.get("label", "knowledge")),
                            section=str(payload.get("section", "Profile")),
                            snippet=_make_snippet(text),
                            text=text,
                            score=hybrid_score,
                        )
                    )

                if ranked:
                    ranked.sort(key=lambda r: r.score, reverse=True)
                    return ranked[:top_k], "qdrant-hybrid"
            except Exception as exc:
                logger.warning("Qdrant query failed; falling back to local lexical search: %s", exc)

        return self._local_search(query, query_tokens, top_k), "local-lexical"

    def _local_search(
        self, query: str, query_tokens: set[str], top_k: int
    ) -> list[RetrievedSource]:
        q_low = query.lower()
        scored: list[RetrievedSource] = []
        for chunk in self._local_chunks:
            text_low = chunk.text.lower()
            doc_tokens = _tokenize(f"{chunk.label} {chunk.text}")
            overlap_count = len(query_tokens & doc_tokens)
            label_bonus = 0.35 if any(t in chunk.label.lower() for t in query_tokens) else 0.0
            exact_phrase_bonus = 0.2 if q_low.strip() and q_low.strip() in text_low else 0.0
            tf = overlap_count / max(math.sqrt(len(doc_tokens) or 1), 1.0)
            raw_score = min(0.98, 0.35 + tf * 0.5 + label_bonus + exact_phrase_bonus)
            if overlap_count == 0 and label_bonus == 0:
                raw_score = 0.15
            scored.append(
                RetrievedSource(
                    id=chunk.id,
                    label=chunk.label,
                    section=chunk.section,
                    snippet=_make_snippet(chunk.text),
                    text=chunk.text,
                    score=round(raw_score, 3),
                )
            )
        scored.sort(key=lambda s: s.score, reverse=True)
        return scored[:top_k]
