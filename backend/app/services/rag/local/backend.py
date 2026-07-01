"""
app/services/rag/local/backend.py — LOCAL_MODE adapter.

Bridges the pure engine.py to the pipeline's types: returns RetrievedChunk
objects and reuses the production SOURCE_FILTERS (so feature modes scope to the
same source tiers) and the citation resolver downstream.
"""

from __future__ import annotations

from typing import Iterator

from app.config import settings
from app.models.domain import RetrievedChunk
from app.services.rag.local import engine
from app.services.rag.retriever import SOURCE_FILTERS

# Keep the local Chain of Evidence tidy: the extractive answer cites every kept
# chunk, so cap the kept set lower than the production top_k.
LOCAL_TOP_K = 4


def search(query: str, mode: str = "qa", top_k: int | None = None) -> list[RetrievedChunk]:
    allowed = SOURCE_FILTERS.get(mode, None)
    allowed_set = set(allowed) if allowed is not None else None
    if top_k is None:
        top_k = min(LOCAL_TOP_K, settings.RAG_TOP_K_FINAL)

    results = engine.search(
        query,
        allowed_sources=allowed_set,
        top_k=top_k,
        min_similarity=settings.RAG_LOCAL_MIN_SIMILARITY,
    )
    return [
        RetrievedChunk(
            chunk_id=chunk["chunk_id"],
            text=chunk["text"],
            score=round(float(score), 4),
            source_tier=chunk["source_tier"],
            metadata=chunk["metadata"],
        )
        for chunk, score in results
    ]


def compose_answer(chunks: list[RetrievedChunk]) -> str:
    results = [(c.model_dump(), c.score) for c in chunks]
    # engine.compose_answer only reads chunk["text"], present in model_dump().
    return engine.compose_answer([(r[0], r[1]) for r in results])


def stream_answer(chunks: list[RetrievedChunk]) -> Iterator[str]:
    yield from engine.stream_tokens(compose_answer(chunks))
