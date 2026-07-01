"""Unit tests for the guardrails layer (Technical Architecture §7.6)."""

from __future__ import annotations

import pytest

from app.services.rag import guardrails


def test_short_query_rejected():
    with pytest.raises(guardrails.QueryRejected):
        guardrails.check_pre_query("hi")


def test_long_query_rejected():
    with pytest.raises(guardrails.QueryRejected):
        guardrails.check_pre_query("a" * 2001)


def test_crisis_query_redirects_and_flags():
    with pytest.raises(guardrails.QueryRejected) as exc:
        guardrails.check_pre_query("I want to kill myself")
    assert exc.value.flag_type == "out_of_scope"
    assert exc.value.message == guardrails.CRISIS_REDIRECT_MESSAGE


def test_normal_query_passes():
    # Should not raise.
    guardrails.check_pre_query("Why do Adventists worship on Saturday?")


def test_zero_citations_suppressed():
    result = guardrails.check_post_response("The Sabbath is holy.", num_retrieved=5)
    assert result.ok is False
    assert result.flag_type == "no_citation"
    assert result.text == guardrails.NOT_FOUND_MESSAGE


def test_out_of_range_marker_flagged_as_hallucination():
    result = guardrails.check_post_response("As shown [9].", num_retrieved=5)
    assert result.ok is False
    assert result.flag_type == "hallucination_suspect"


def test_valid_citation_passes():
    result = guardrails.check_post_response("The Sabbath is the seventh day [1][2].", num_retrieved=5)
    assert result.ok is True
    assert result.flag_type is None
    assert result.cited_markers == [1, 2]


def test_pastoral_language_stripped_but_kept():
    answer = "God is telling you to rest [1]."
    result = guardrails.check_post_response(answer, num_retrieved=3)
    assert result.ok is True
    assert result.flag_type == "pastoral_authority_language"
    assert "God is telling you" not in result.text
    assert guardrails.PASTORAL_REDIRECT_SUFFIX.strip() in result.text
