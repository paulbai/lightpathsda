"""
app/services/rag/retriever.py — Pinecone semantic search with namespaces.

Implements step 1-2 of the retrieval flow (Technical Architecture §7.3):
embed -> Pinecone search (top_k=20) filtered by the source tiers allowed for
the current feature mode (§7.2).

The corpus is split across Pinecone namespaces (§10.5):
    bible-kjv, bible-nkjv, egw, church-manual, fundamentals
We query each namespace allowed by the mode and merge the candidates; the
reranker then trims the merged set to the final top_k.

The cosine similarity returned by Pinecone is preserved on each chunk as
`score` and is the value the threshold gate (0.72) and confidence levels
(§7.5) are computed from — the reranker reorders but does not overwrite it.
"""

from __future__ import annotations

from functools import lru_cache
from typing import TYPE_CHECKING, Optional

from app.config import settings
from app.models.domain import RetrievedChunk

if TYPE_CHECKING:
    from pinecone import Pinecone

# Feature mode -> allowed source tiers (Technical Architecture §7.2).
# None means "all sources" (the open Q&A engine).
SOURCE_FILTERS: dict[str, Optional[list[str]]] = {
    "qa": None,
    "sabbath_school": ["bible", "egw"],
    "sermon": ["bible", "egw", "fundamentals"],
    "onboarding": ["bible", "egw", "fundamentals", "church_manual"],
}

# Source tier -> Pinecone namespaces holding that tier's chunks (§10.5).
TIER_NAMESPACES: dict[str, list[str]] = {
    "bible": ["bible-kjv", "bible-nkjv"],
    "egw": ["egw"],
    "church_manual": ["church-manual"],
    "fundamentals": ["fundamentals"],
}

ALL_TIERS = list(TIER_NAMESPACES.keys())


@lru_cache(maxsize=1)
def _index():
    from pinecone import Pinecone

    pc: "Pinecone" = Pinecone(api_key=settings.PINECONE_API_KEY)
    return pc.Index(settings.PINECONE_INDEX_NAME)


def _namespaces_for_mode(mode: str) -> list[tuple[str, str]]:
    """Return (source_tier, namespace) pairs to query for a feature mode."""
    allowed = SOURCE_FILTERS.get(mode, None)
    tiers = allowed if allowed is not None else ALL_TIERS
    pairs: list[tuple[str, str]] = []
    for tier in tiers:
        for ns in TIER_NAMESPACES.get(tier, []):
            pairs.append((tier, ns))
    return pairs


def retrieve(
    embedding: list[float],
    mode: str = "qa",
    top_k: Optional[int] = None,
) -> list[RetrievedChunk]:
    """Semantic search across the namespaces allowed for `mode`.

    Returns up to top_k candidates per namespace, merged and sorted by cosine
    score descending. No threshold is applied here — that is the pipeline's job
    after reranking.
    """
    top_k = top_k or settings.RAG_TOP_K_RETRIEVAL
    index = _index()
    chunks: list[RetrievedChunk] = []

    for source_tier, namespace in _namespaces_for_mode(mode):
        result = index.query(
            namespace=namespace,
            vector=embedding,
            top_k=top_k,
            include_metadata=True,
        )
        for match in result.get("matches", []):
            metadata = match.get("metadata", {}) or {}
            chunks.append(
                RetrievedChunk(
                    chunk_id=str(match["id"]),
                    text=str(metadata.get("text", "")),
                    score=float(match["score"]),
                    source_tier=metadata.get("source", source_tier),
                    metadata=metadata,
                )
            )

    chunks.sort(key=lambda c: c.score, reverse=True)
    return chunks[:top_k]
