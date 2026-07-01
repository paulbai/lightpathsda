"""
scripts/ingest/ingest_church_manual.py — Church Manual ingest (Phase 0, run once).

TODO (Technical Architecture §7.1):
  Parse the current Church Manual at section headers (one numbered section =
  one chunk; SentenceSplitter for long sections), metadata
  {source:"church_manual", section_number, section_title, chapter}, embed,
  upsert into Pinecone namespace "church-manual". Source files live in
  corpus/church_manual/.

REQUIRES written confirmation the Church Manual may be reproduced in-platform.
"""

from __future__ import annotations


def main() -> None:
    raise NotImplementedError("ingest_church_manual — Phase 0 corpus ingest")


if __name__ == "__main__":
    main()
