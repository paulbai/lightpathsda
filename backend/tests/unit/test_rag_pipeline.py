"""Unit tests for RAG pipeline helpers (Technical Architecture §7).

Pure-logic tests only. End-to-end generation is covered by integration tests
that mock OpenAI / Pinecone / Anthropic.
"""

from __future__ import annotations

from app.models.domain import RetrievedChunk
from app.services.rag import pipeline
from app.services.rag.retriever import SOURCE_FILTERS, _namespaces_for_mode


def test_source_filters_match_spec():
    assert SOURCE_FILTERS["qa"] is None
    assert SOURCE_FILTERS["sabbath_school"] == ["bible", "egw"]
    assert SOURCE_FILTERS["sermon"] == ["bible", "egw", "fundamentals"]
    assert SOURCE_FILTERS["onboarding"] == ["bible", "egw", "fundamentals", "church_manual"]


def test_qa_mode_queries_all_namespaces():
    namespaces = {ns for _, ns in _namespaces_for_mode("qa")}
    assert namespaces == {"bible-kjv", "bible-nkjv", "egw", "church-manual", "fundamentals"}


def test_sabbath_school_mode_excludes_manual_and_fundamentals():
    namespaces = {ns for _, ns in _namespaces_for_mode("sabbath_school")}
    assert namespaces == {"bible-kjv", "bible-nkjv", "egw"}


def test_prompt_mode_mapping_complete():
    assert set(pipeline.PROMPT_BY_MODE) == {"qa", "sabbath_school", "sermon", "onboarding"}


def test_assemble_context_numbers_chunks():
    chunks = [
        RetrievedChunk(chunk_id="a", text="Alpha.", score=0.9, source_tier="bible", metadata={}),
        RetrievedChunk(chunk_id="b", text="Beta.", score=0.8, source_tier="egw", metadata={}),
    ]
    context = pipeline._assemble_context(chunks)
    assert "[1]" in context and "[2]" in context
    assert "Alpha." in context and "Beta." in context
