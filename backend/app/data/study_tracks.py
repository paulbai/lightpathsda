"""
app/data/study_tracks.py — the 8 Personal Study Plan tracks (PRD §5.6.2) as
pure data. Single source for the production seed and LOCAL_MODE.

`description` values are composed (the PRD supplies only title/duration/sources).
"""

from __future__ import annotations

TRACKS: list[dict] = [
    {
        "track_key": "understanding-the-sabbath",
        "title": "Understanding the Sabbath",
        "description": "Why Saturday is the Bible Sabbath — its origin, meaning, and practical observance.",
        "duration_weeks": 4,
        "primary_sources": ["Bible", "Great Controversy", "Desire of Ages"],
        "sort_order": 0,
    },
    {
        "track_key": "the-sanctuary-doctrine",
        "title": "The Sanctuary Doctrine",
        "description": "The earthly and heavenly sanctuary, the priestly ministry of Christ, and the judgment.",
        "duration_weeks": 6,
        "primary_sources": ["Bible", "Patriarchs & Prophets", "Great Controversy"],
        "sort_order": 1,
    },
    {
        "track_key": "the-state-of-the-dead",
        "title": "The State of the Dead",
        "description": "What the Bible teaches about death, the soul, and the hope of the resurrection.",
        "duration_weeks": 3,
        "primary_sources": ["Bible", "Ministry of Healing", "Testimonies"],
        "sort_order": 2,
    },
    {
        "track_key": "daniel-and-revelation-overview",
        "title": "Daniel & Revelation Overview",
        "description": "A guided survey of Bible prophecy through the books of Daniel and Revelation.",
        "duration_weeks": 8,
        "primary_sources": ["Bible", "Great Controversy", "Prophets & Kings"],
        "sort_order": 3,
    },
    {
        "track_key": "the-health-message",
        "title": "The Health Message",
        "description": "The Adventist health message and its biblical foundations for body and mind.",
        "duration_weeks": 3,
        "primary_sources": ["Bible", "Ministry of Healing", "Counsels on Diet"],
        "sort_order": 4,
    },
    {
        "track_key": "righteousness-by-faith",
        "title": "Righteousness by Faith",
        "description": "Salvation by grace through faith in Jesus Christ, and the assurance it brings.",
        "duration_weeks": 4,
        "primary_sources": ["Bible", "Steps to Christ", "Desire of Ages"],
        "sort_order": 5,
    },
    {
        "track_key": "ellen-white-and-the-spirit-of-prophecy",
        "title": "Ellen White & the Spirit of Prophecy",
        "description": "Who Ellen G. White was and how the Spirit of Prophecy relates to Scripture.",
        "duration_weeks": 3,
        "primary_sources": ["Selected EGW writings", "Church Manual"],
        "sort_order": 6,
    },
    {
        "track_key": "preparing-for-baptism",
        "title": "Preparing for Baptism",
        "description": "A guided walk through the core beliefs in preparation for baptism and church membership.",
        "duration_weeks": 5,
        "primary_sources": ["All corpus sources", "28 Fundamentals"],
        "sort_order": 7,
    },
]
