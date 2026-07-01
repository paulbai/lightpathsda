"""
scripts/ingest/ingest_fundamentals.py — 28 Fundamental Beliefs ingest (Phase 0).

TODO (Technical Architecture §7.1):
  One document per belief (28 total), metadata
  {source:"fundamentals", belief_number, belief_title}, embed, upsert into
  Pinecone namespace "fundamentals". Source files live in corpus/fundamentals/.
"""

from __future__ import annotations


def main() -> None:
    raise NotImplementedError("ingest_fundamentals — Phase 0 corpus ingest")


if __name__ == "__main__":
    main()
