"""
app/data/onboarding_stages.py — the 9 New Believer Path stages (PRD §5.3.2)
as pure data. Used by LOCAL_MODE (and any future onboarding-stages seed).
"""

from __future__ import annotations

# (stage_number, stage_key, title, description, estimated_minutes)
STAGES: list[dict] = [
    {"id": 1, "stage_number": 1, "stage_key": "welcome-orientation", "title": "Welcome & Orientation",
     "description": "What is the SDA church? Brief history, global scope, core identity.", "estimated_minutes": 8},
    {"id": 2, "stage_number": 2, "stage_key": "bible-foundation", "title": "The Bible — Our Foundation",
     "description": "How SDA members approach Scripture. Sola Scriptura explained simply.", "estimated_minutes": 13},
    {"id": 3, "stage_number": 3, "stage_key": "the-godhead", "title": "The Godhead",
     "description": "Trinity doctrine explained; EGW and Scripture cross-referenced.", "estimated_minutes": 13},
    {"id": 4, "stage_number": 4, "stage_key": "salvation-grace", "title": "Salvation & Grace",
     "description": "Righteousness by faith; Investigative Judgment introduction.", "estimated_minutes": 18},
    {"id": 5, "stage_number": 5, "stage_key": "the-sabbath", "title": "The Sabbath",
     "description": "Why Saturday; Biblical and historical evidence; practical observance.", "estimated_minutes": 18},
    {"id": 6, "stage_number": 6, "stage_key": "health-lifestyle", "title": "Health & Lifestyle",
     "description": "The health message; Daniel 1 connection; practical guidance.", "estimated_minutes": 13},
    {"id": 7, "stage_number": 7, "stage_key": "prophecy-last-days", "title": "Prophecy & Last Days",
     "description": "Daniel, Revelation overview; the Great Controversy framework.", "estimated_minutes": 23},
    {"id": 8, "stage_number": 8, "stage_key": "church-community", "title": "The Church Community",
     "description": "Membership, baptism, the Church Manual; what joining means.", "estimated_minutes": 13},
    {"id": 9, "stage_number": 9, "stage_key": "your-next-step", "title": "Your Next Step",
     "description": "Connects user to local church finder or pastor contact guidance.", "estimated_minutes": 5},
]
