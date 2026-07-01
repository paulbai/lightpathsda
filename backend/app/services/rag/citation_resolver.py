"""
app/services/rag/citation_resolver.py — chunks -> Citation objects.

Maps each context chunk (numbered [1], [2], ... in the order it was given to
Claude) to a Citation for the Chain of Evidence panel. Confidence is derived
from the cosine similarity score (Technical Architecture §7.5):

    >= 0.88           -> high
    0.78 .. 0.8799    -> medium
    0.72 .. 0.7799    -> partial

The `reference` string is built from each source tier's metadata.
"""

from __future__ import annotations

import re

from app.models.domain import Citation, RetrievedChunk

HIGH_THRESHOLD = 0.88
MEDIUM_THRESHOLD = 0.78


def confidence_for_score(score: float) -> str:
    if score >= HIGH_THRESHOLD:
        return "high"
    if score >= MEDIUM_THRESHOLD:
        return "medium"
    return "partial"


def _excerpt(text: str, max_sentences: int = 3) -> str:
    """First 1-3 sentences of the chunk (Chain of Evidence shows a short excerpt)."""
    text = text.strip()
    if not text:
        return ""
    sentences = re.split(r"(?<=[.!?])\s+", text)
    return " ".join(sentences[:max_sentences]).strip()


def _reference(chunk: RetrievedChunk) -> str:
    """Human-readable reference string per source tier, from chunk metadata."""
    m = chunk.metadata
    tier = chunk.source_tier

    if tier == "bible":
        translation = m.get("translation", "")
        book = m.get("book", "")
        chapter = m.get("chapter", "")
        v_start = m.get("verse_start")
        v_end = m.get("verse_end")
        verses = f"{v_start}-{v_end}" if v_end and v_end != v_start else f"{v_start}"
        ref = f"{book} {chapter}:{verses}".strip()
        return f"{ref} ({translation})" if translation else ref

    if tier == "egw":
        book = m.get("book_title", "")
        page = m.get("page_ref")
        return f"{book}, p.{page}" if page else book

    if tier == "church_manual":
        section = m.get("section_number", "")
        title = m.get("section_title", "")
        return f"Church Manual §{section} — {title}".strip(" —")

    if tier == "fundamentals":
        number = m.get("belief_number", "")
        title = m.get("belief_title", "")
        return f"Fundamental Belief {number}: {title}".strip(": ")

    return m.get("reference", chunk.chunk_id)


def resolve_citations(chunks: list[RetrievedChunk]) -> list[Citation]:
    """Build a Citation for each chunk, numbered from 1 in the given order."""
    citations: list[Citation] = []
    for i, chunk in enumerate(chunks, start=1):
        citations.append(
            Citation(
                marker=i,
                source_tier=chunk.source_tier,
                reference=_reference(chunk),
                excerpt=_excerpt(chunk.text),
                confidence=confidence_for_score(chunk.score),
                full_source_url=chunk.metadata.get("full_source_url"),
            )
        )
    return citations
