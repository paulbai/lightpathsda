"""Unit tests for the LOCAL_MODE lexical engine (pure, no external services)."""

from __future__ import annotations

from app.services.rag.local import engine


def _scores(query: str, allowed=None, k: int = 4, min_sim: float = 0.0):
    return engine.search(query, allowed_sources=allowed, top_k=k, min_similarity=min_sim)


def test_sabbath_query_returns_sabbath_passages():
    results = _scores("Why do Adventists worship on Saturday?")
    assert results, "expected at least one match"
    text = " ".join(c["text"].lower() for c, _ in results)
    assert "sabbath" in text  # synonym expansion connects Saturday -> sabbath


def test_state_of_dead_query_matches():
    results = _scores("What does the Bible say happens when we die?")
    refs = " ".join(c["metadata"].get("reference", "") for c, _ in results)
    assert "Ecclesiastes" in refs or "Psalms" in refs or "Daniel" in refs


def test_source_filter_restricts_tier():
    results = _scores("salvation by grace through faith", allowed={"bible"})
    assert all(c["source_tier"] == "bible" for c, _ in results)


def test_scores_descending_and_normalised():
    results = _scores("the second coming of Christ", k=4)
    scores = [s for _, s in results]
    assert scores == sorted(scores, reverse=True)
    assert all(0.0 <= s <= 1.0001 for s in scores)


def test_compose_answer_has_sequential_markers():
    results = _scores("the sabbath", k=3)
    answer = engine.compose_answer(results)
    for i in range(1, len(results) + 1):
        assert f"[{i}]" in answer


def test_no_match_returns_empty():
    results = _scores("xyzzy quux nonsense token", min_sim=0.06)
    assert results == []
