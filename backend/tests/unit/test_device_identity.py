"""Unit tests for device-id validation (Technical Architecture §6.2, §9)."""

from __future__ import annotations

from app.dependencies import UUID_PATTERN


def test_accepts_valid_uuid_v4():
    assert UUID_PATTERN.match("3c142954-f4fe-4597-b5b7-60297fbcfaf4")


def test_rejects_non_v4_version():
    # version nibble is 1, not 4
    assert not UUID_PATTERN.match("3c142954-f4fe-1597-b5b7-60297fbcfaf4")


def test_rejects_bad_variant():
    # variant nibble is 'c', must be 8/9/a/b
    assert not UUID_PATTERN.match("3c142954-f4fe-4597-c5b7-60297fbcfaf4")


def test_rejects_garbage():
    assert not UUID_PATTERN.match("not-a-uuid")
    assert not UUID_PATTERN.match("")
