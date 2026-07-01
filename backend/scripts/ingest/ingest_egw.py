"""
scripts/ingest/ingest_egw.py — Ellen G. White corpus ingest (Phase 0, run once).

TODO (Technical Architecture §7.1, §10.1):
  Pull EGW writings from the EGW Estate API (EGW_API_KEY), chunk with
  LlamaIndex SentenceSplitter (512 tokens, 64 overlap), attach metadata
  {source:"egw", book_title, chapter_title, paragraph_ref, egw_id, page_ref},
  embed with text-embedding-3-small, upsert into Pinecone namespace "egw".

REQUIRES written confirmation of EGW Estate API terms for a commercial AI
product before running (PRD §7.4 Critical Pre-Development Action).
"""

from __future__ import annotations


def main() -> None:
    raise NotImplementedError("ingest_egw — Phase 0 corpus ingest")


if __name__ == "__main__":
    main()
