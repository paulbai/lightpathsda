"""
scripts/ingest/fetch_kjv.py — download the public-domain KJV as per-book JSON.

Pulls the 66 books from the public-domain aruljohn/Bible-kjv repository into
BIBLE_KJV_DIR (default <repo>/corpus/bible). No API key needed — the KJV is
public domain. Run this once before ingest_bible.py.

    python scripts/ingest/fetch_kjv.py
"""

from __future__ import annotations

import os
import sys
import urllib.request

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from scripts.ingest.ingest_bible import kjv_dir  # noqa: E402

BASE = "https://raw.githubusercontent.com/aruljohn/Bible-kjv/master"

# Source filenames are space-free (e.g. "1Samuel.json", "SongofSolomon.json").
BOOKS = [
    "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Joshua",
    "Judges", "Ruth", "1Samuel", "2Samuel", "1Kings", "2Kings",
    "1Chronicles", "2Chronicles", "Ezra", "Nehemiah", "Esther", "Job",
    "Psalms", "Proverbs", "Ecclesiastes", "SongofSolomon", "Isaiah",
    "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos",
    "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai",
    "Zechariah", "Malachi", "Matthew", "Mark", "Luke", "John", "Acts",
    "Romans", "1Corinthians", "2Corinthians", "Galatians", "Ephesians",
    "Philippians", "Colossians", "1Thessalonians", "2Thessalonians",
    "1Timothy", "2Timothy", "Titus", "Philemon", "Hebrews", "James",
    "1Peter", "2Peter", "1John", "2John", "3John", "Jude", "Revelation",
]


def main() -> None:
    out_dir = kjv_dir()
    os.makedirs(out_dir, exist_ok=True)
    ok = 0
    for book in BOOKS:
        url = f"{BASE}/{book}.json"
        dest = os.path.join(out_dir, f"{book}.json")
        try:
            urllib.request.urlretrieve(url, dest)
            ok += 1
            print(f"  ✓ {book}")
        except Exception as exc:  # noqa: BLE001
            print(f"  ✗ {book}: {exc}")
    print(f"\nDownloaded {ok}/{len(BOOKS)} books to {out_dir}")
    if ok != len(BOOKS):
        sys.exit("Some books failed to download.")


if __name__ == "__main__":
    main()
