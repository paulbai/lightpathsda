"""
scripts/ingest/ingest_bible.py — KJV Bible corpus ingest (Phase 0).

The King James Version is PUBLIC DOMAIN, so this slice needs no licensing — only
OpenAI (embeddings) + Pinecone (vector store) keys. (NKJV is licensed and is
ingested separately via API.Bible per Technical Architecture §10.2.)

Pipeline (Technical Architecture §7.1, §10.4, §10.5):
  read KJV JSON -> verse-level chunks (1-5 consecutive verses) ->
  embed with text-embedding-3-small (1536-d) -> upsert to Pinecone
  namespace "bible-kjv" with full metadata for the citation resolver.

Source: per-book JSON files in BIBLE_KJV_DIR (default <repo>/corpus/bible),
in the public-domain aruljohn/Bible-kjv format:
    {"book": "...", "chapters": [{"chapter": "1", "verses": [{"verse":"1","text":"..."}]}]}
Run `python scripts/ingest/fetch_kjv.py` first to download them.

Usage:
    python scripts/ingest/ingest_bible.py --dry-run        # parse + chunk, no keys
    python scripts/ingest/ingest_bible.py                  # full ingest (needs keys)
    python scripts/ingest/ingest_bible.py --limit 200      # ingest first 200 chunks
"""

from __future__ import annotations

import argparse
import glob
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

NAMESPACE = "bible-kjv"
EMBED_MODEL = "text-embedding-3-small"
EMBED_DIM = 1536
MAX_VERSES_PER_CHUNK = 5
EMBED_BATCH = 96

DEFAULT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "..", "corpus", "bible")
)


def kjv_dir() -> str:
    return os.environ.get("BIBLE_KJV_DIR", DEFAULT_DIR)


def load_books(directory: str) -> list[dict]:
    """Load all per-book KJV JSON files from a directory (aruljohn format)."""
    files = sorted(glob.glob(os.path.join(directory, "*.json")))
    books = []
    for path in files:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
        if isinstance(data, dict) and "chapters" in data:
            books.append(data)
    return books


def build_chunks(books: list[dict], max_verses: int = MAX_VERSES_PER_CHUNK) -> list[dict]:
    """Pure verse-chunker: group up to `max_verses` consecutive verses per chapter.

    Returns chunk dicts ready for embedding/upsert. Pure (no I/O) so it is
    unit-testable without network or keys.
    """
    chunks: list[dict] = []
    for book in books:
        book_name = book.get("book", "Unknown")
        for chapter in book.get("chapters", []):
            chap_num = int(str(chapter.get("chapter", "0")))
            verses = chapter.get("verses", [])
            for i in range(0, len(verses), max_verses):
                group = verses[i : i + max_verses]
                if not group:
                    continue
                v_start = int(str(group[0]["verse"]))
                v_end = int(str(group[-1]["verse"]))
                text = " ".join(v["text"].strip() for v in group)
                ref = f"{book_name} {chap_num}:{v_start}" + (
                    f"-{v_end}" if v_end != v_start else ""
                )
                chunks.append(
                    {
                        "id": f"kjv-{book_name}-{chap_num}-{v_start}-{v_end}".replace(" ", "_"),
                        "text": text,
                        "metadata": {
                            "source": "bible",
                            "translation": "KJV",
                            "book": book_name,
                            "chapter": chap_num,
                            "verse_start": v_start,
                            "verse_end": v_end,
                            "reference": f"{ref} (KJV)",
                            "text": text,  # retriever reads metadata['text']
                            "full_source_url": (
                                "https://www.biblegateway.com/passage/?search="
                                f"{book_name}+{chap_num}:{v_start}-{v_end}&version=KJV"
                            ),
                        },
                    }
                )
    return chunks


def _embed_batch(client, texts: list[str]) -> list[list[float]]:
    resp = client.embeddings.create(model=EMBED_MODEL, input=texts)
    return [d.embedding for d in resp.data]


def embed_and_upsert(chunks: list[dict]) -> int:
    """Embed chunks and upsert to Pinecone. Requires OPENAI + PINECONE keys."""
    from openai import OpenAI
    from pinecone import Pinecone, ServerlessSpec

    from app.config import settings

    openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
    pc = Pinecone(api_key=settings.PINECONE_API_KEY)

    existing = {idx["name"] for idx in pc.list_indexes()}
    if settings.PINECONE_INDEX_NAME not in existing:
        print(f"Creating Pinecone index '{settings.PINECONE_INDEX_NAME}' ({EMBED_DIM}-d, cosine)…")
        pc.create_index(
            name=settings.PINECONE_INDEX_NAME,
            dimension=EMBED_DIM,
            metric="cosine",
            spec=ServerlessSpec(cloud="aws", region=settings.PINECONE_ENVIRONMENT),
        )
    index = pc.Index(settings.PINECONE_INDEX_NAME)

    total = 0
    for i in range(0, len(chunks), EMBED_BATCH):
        batch = chunks[i : i + EMBED_BATCH]
        vectors = _embed_batch(openai_client, [c["text"] for c in batch])
        index.upsert(
            namespace=NAMESPACE,
            vectors=[(c["id"], vec, c["metadata"]) for c, vec in zip(batch, vectors)],
        )
        total += len(batch)
        print(f"  upserted {total}/{len(chunks)}")
    return total


def main() -> None:
    parser = argparse.ArgumentParser(description="Ingest the public-domain KJV into Pinecone.")
    parser.add_argument("--dry-run", action="store_true", help="Parse + chunk only; no keys needed.")
    parser.add_argument("--limit", type=int, default=None, help="Cap number of chunks (testing).")
    args = parser.parse_args()

    directory = kjv_dir()
    books = load_books(directory)
    if not books:
        sys.exit(
            f"No KJV book files in {directory}.\n"
            "Run: python scripts/ingest/fetch_kjv.py"
        )

    chunks = build_chunks(books)
    if args.limit:
        chunks = chunks[: args.limit]

    print(f"Loaded {len(books)} books -> {len(chunks)} verse-chunks (max {MAX_VERSES_PER_CHUNK} verses each).")
    if chunks:
        sample = chunks[0]
        print(f"  sample id:   {sample['id']}")
        print(f"  sample ref:  {sample['metadata']['reference']}")
        print(f"  sample text: {sample['text'][:90]}…")

    if args.dry_run:
        print("Dry run complete — no embeddings created, nothing upserted.")
        return

    count = embed_and_upsert(chunks)
    print(f"Done. Embedded + upserted {count} chunks to namespace '{NAMESPACE}'.")


if __name__ == "__main__":
    main()
