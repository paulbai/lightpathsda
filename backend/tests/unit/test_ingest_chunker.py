"""Unit tests for the KJV verse-chunker (pure; no keys/network)."""

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from scripts.ingest.ingest_bible import build_chunks  # noqa: E402


def _book(name, chapter, n_verses):
    return {
        "book": name,
        "chapters": [
            {"chapter": str(chapter), "verses": [{"verse": str(i), "text": f"v{i}"} for i in range(1, n_verses + 1)]}
        ],
    }


def test_groups_up_to_five_verses():
    chunks = build_chunks([_book("Genesis", 1, 7)], max_verses=5)
    assert len(chunks) == 2  # 5 + 2
    assert (chunks[0]["metadata"]["verse_start"], chunks[0]["metadata"]["verse_end"]) == (1, 5)
    assert (chunks[1]["metadata"]["verse_start"], chunks[1]["metadata"]["verse_end"]) == (6, 7)


def test_reference_and_metadata_shape():
    chunks = build_chunks([_book("Genesis", 1, 3)])
    m = chunks[0]["metadata"]
    assert m["reference"] == "Genesis 1:1-3 (KJV)"
    assert m["source"] == "bible" and m["translation"] == "KJV"
    assert m["text"] == chunks[0]["text"]  # retriever reads metadata['text']


def test_single_verse_reference_and_id():
    book = {"book": "John", "chapters": [{"chapter": "3", "verses": [{"verse": "16", "text": "..."}]}]}
    c = build_chunks([book])[0]
    assert c["metadata"]["reference"] == "John 3:16 (KJV)"
    assert c["id"] == "kjv-John-3-16-16"
