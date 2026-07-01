"""
app/data/calendar_2026.py — the official 2026 GC calendar as pure data.

Single source of truth for both the production seed (scripts/seed/seed_calendar.py)
and LOCAL_MODE's in-memory store. No external dependencies.

See PRD §5.7.4 for the source list and scripts/seed/seed_calendar.py / the
git history for the category-assignment review notes.
"""

from __future__ import annotations

EVENT_YEAR = 2026
EXTERNAL_URL = "https://www.adventist.org/special-days/"


def _event(
    date_start: str,
    title: str,
    category: str,
    *,
    date_end: str | None = None,
    is_offering: bool = False,
    offering_destination: str | None = None,
) -> dict:
    return {
        "event_year": EVENT_YEAR,
        "event_date_start": date_start,
        "event_date_end": date_end,
        "title": title,
        "description": None,  # Calendar Neutrality — no interpretation (PRD §6)
        "category": category,
        "is_offering": is_offering,
        "offering_destination": offering_destination,
        "external_url": EXTERNAL_URL,
    }


# 2026 GC Calendar — PRD §5.7.4, chronological. Category assignments marked
# `review:` are best-fit (only 7 categories exist); confirm via the admin tool.
EVENTS: list[dict] = [
    # -- January ------------------------------------------------------------
    _event("2026-01-03", "Day of Fasting and Prayer", "prayer"),
    _event("2026-01-07", "Ten Days of Prayer", "prayer", date_end="2026-01-17"),
    _event("2026-01-10", "Health Ministries", "health"),
    _event("2026-01-17", "Religious Liberty Day", "mission"),  # review
    # -- February -----------------------------------------------------------
    _event("2026-02-07", "Reach the World: Personal Outreach", "mission",
           is_offering=True, offering_destination="Newbold College (100% to Newbold)"),
    _event("2026-02-14", "Christian Home and Marriage Week", "family", date_end="2026-02-21"),
    # -- March --------------------------------------------------------------
    _event("2026-03-07", "Women's Day of Prayer", "family"),
    _event("2026-03-14", "Adventist World Radio", "education",
           is_offering=True, offering_destination="Adventist World Radio"),
    _event("2026-03-21", "Youth Week of Prayer", "youth", date_end="2026-03-28"),
    _event("2026-03-21", "Global Youth Day / Global Children's Day", "youth"),
    _event("2026-03-28", "Christian Education", "education"),
    # -- April --------------------------------------------------------------
    _event("2026-04-04", "Day of Fasting and Prayer", "prayer"),
    _event("2026-04-04", "Youth Spiritual Commitment", "youth"),
    _event("2026-04-11", "Friends of Hope Day (Visitor's Day)", "mission"),  # review
    _event("2026-04-11", "Hope Channel International", "education",
           is_offering=True, offering_destination="Hope Channel"),
    _event("2026-04-11", "World Impact Day — Distribution of Missionary Book", "mission"),
    _event("2026-04-11", "Literature Evangelism Rally Week", "mission", date_end="2026-04-17"),
    _event("2026-04-18", "Possibility Ministries Day", "health"),  # review
    # -- May ----------------------------------------------------------------
    _event("2026-05-02", "Drug Awareness Month", "health", date_end="2026-05-30"),
    _event("2026-05-02", "Reach the World: Using Communication Channels", "mission"),  # review
    _event("2026-05-09", "Disaster and Famine Relief Offering", "stewardship",
           is_offering=True, offering_destination="Disaster and Famine Relief (100% to TED)"),
    _event("2026-05-16", "Global Adventurer's Day", "youth"),
    _event("2026-05-23", "World Day of Prayer for Children at Risk", "youth"),  # review
    # -- June ---------------------------------------------------------------
    _event("2026-06-06", "Reach the World: Bible Study, Sabbath School & Correspondence Courses", "mission"),
    _event("2026-06-13", "Women's Ministries Emphasis Day", "family"),
    _event("2026-06-20", "Reach the World: Nurture and Reclaiming", "mission"),
    _event("2026-06-20", "Adventist Church World Refugee Day", "mission"),  # review
    _event("2026-06-27", "World Public Campus Ministries Day", "youth"),  # review
    # -- July ---------------------------------------------------------------
    _event("2026-07-04", "Day of Prayer and Fasting", "prayer"),
    _event("2026-07-11", "Missions Promotion", "mission",
           is_offering=True, offering_destination="World Mission Budget (100% to GC)"),
    _event("2026-07-18", "Reach the World: Media Ministry", "education"),  # review
    _event("2026-07-25", "Children's Sabbath", "youth"),
    # -- August -------------------------------------------------------------
    _event("2026-08-01", "Global Mission Evangelism", "mission"),
    _event("2026-08-08", "Reach the World: Church Planting", "mission"),
    _event("2026-08-15", "Education Day", "education"),
    _event("2026-08-22", "enditnow Day (Violence against Women Awareness)", "family"),  # review
    _event("2026-08-22", "Lay Evangelism", "mission"),
    # -- September ----------------------------------------------------------
    _event("2026-09-05", "Youth Spiritual & Mission Commitment Day", "youth"),
    _event("2026-09-06", "Family Togetherness Week", "family", date_end="2026-09-12"),
    _event("2026-09-12", "Family Togetherness Day of Prayer", "family"),
    _event("2026-09-12", "Unusual Opportunities Offering", "mission",
           is_offering=True, offering_destination="Unusual Opportunities — World Mission Budget (100% to GC)"),
    _event("2026-09-19", "Pathfinder Day", "youth"),
    _event("2026-09-26", "Sabbath School Guest Day", "mission"),  # review
    # -- October ------------------------------------------------------------
    _event("2026-10-03", "Day of Prayer and Fasting", "prayer"),
    _event("2026-10-03", "Adventist Review Subscription Promotion", "education"),  # review
    _event("2026-10-10", "Pastor Appreciation Day", "stewardship"),  # review
    _event("2026-10-17", "Adventist Heritage and Spirit of Prophecy", "education"),  # review
    _event("2026-10-24", "Creation Sabbath", "education"),  # review
    # -- November -----------------------------------------------------------
    _event("2026-11-07", "Week of Prayer", "prayer", date_end="2026-11-14"),
    _event("2026-11-14", "Annual Sacrifice Offering", "stewardship",
           is_offering=True, offering_destination="Annual Sacrifice (Global Mission — 100% to GC)"),
    _event("2026-11-14", "e-Week of Prayer for Youth and Young Adults", "youth", date_end="2026-11-20"),  # review
    _event("2026-11-21", "World Orphans & Vulnerable Children Day", "youth"),  # review
    _event("2026-11-28", "HIV/AIDS Awareness", "health"),
    _event("2026-11-28", "Stewardship Revival Week", "stewardship", date_end="2026-12-05"),
    # -- December -----------------------------------------------------------
    _event("2026-12-05", "Stewardship Sabbath", "stewardship"),
    _event("2026-12-12", "Health Emphasis", "health"),
]
