"""Unit tests for the citation resolver (Technical Architecture §7.5)."""

from __future__ import annotations

from app.models.domain import RetrievedChunk
from app.services.rag.citation_resolver import confidence_for_score, resolve_citations


def test_confidence_tiers():
    assert confidence_for_score(0.95) == "high"
    assert confidence_for_score(0.88) == "high"
    assert confidence_for_score(0.80) == "medium"
    assert confidence_for_score(0.78) == "medium"
    assert confidence_for_score(0.75) == "partial"
    assert confidence_for_score(0.72) == "partial"


def test_bible_reference_formatting():
    chunk = RetrievedChunk(
        chunk_id="c1",
        text="In the beginning God created the heaven and the earth.",
        score=0.91,
        source_tier="bible",
        metadata={
            "translation": "KJV",
            "book": "Genesis",
            "chapter": 1,
            "verse_start": 1,
            "verse_end": 1,
        },
    )
    citation = resolve_citations([chunk])[0]
    assert citation.marker == 1
    assert citation.reference == "Genesis 1:1 (KJV)"
    assert citation.confidence == "high"


def test_egw_reference_and_markers_increment():
    chunks = [
        RetrievedChunk(chunk_id="a", text="First.", score=0.80, source_tier="bible",
                       metadata={"book": "John", "chapter": 3, "verse_start": 16}),
        RetrievedChunk(chunk_id="b", text="Quote.", score=0.74, source_tier="egw",
                       metadata={"book_title": "Desire of Ages", "page_ref": 231}),
    ]
    citations = resolve_citations(chunks)
    assert [c.marker for c in citations] == [1, 2]
    assert citations[1].reference == "Desire of Ages, p.231"
    assert citations[1].confidence == "partial"
