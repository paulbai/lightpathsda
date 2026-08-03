"""
app/services/features/sermon.py — Sermon framework generator (PRD §5.5).

Sections: Title Suggestions / Introduction / Body Point 1-3 / Illustration Bank
/ Doctrinal Anchor / Appeal & Close / Full Citation List.

Two paths, one LessonPackage wire shape (heading + markdown content sections):
  * production — Claude via the RAG pipeline (mode "sermon", SERMON_PROMPT,
    sources [bible, egw, fundamentals]); labelled output split into sections.
  * LOCAL_MODE — extractive composer over retrieved passages, templated
    connective tissue (research accelerator only; clearly a demo approximation).
"""

from __future__ import annotations

import re

from app.config import settings
from app.models.response import LessonPackage, LessonSection
from app.services.rag import pipeline
from app.services.rag.citation_resolver import resolve_citations

SERMON_HEADINGS = [
    "TITLE SUGGESTIONS",
    "INTRODUCTION",
    "BODY POINT 1",
    "BODY POINT 2",
    "BODY POINT 3",
    "ILLUSTRATION BANK",
    "DOCTRINAL ANCHOR",
    "APPEAL & CLOSE",
    "FULL CITATION LIST",
]

AUDIENCE_LABEL = {
    "general": "the general congregation",
    "youth": "a youth congregation",
    "children": "children",
    "new_members": "new members",
    "prayer_meeting": "a prayer meeting",
}
LENGTH_LABEL = {"short": "15–20 minutes", "standard": "30–40 minutes", "extended": "45–60 minutes"}


def generate_sermon(
    topic: str | None = None,
    scripture: str | None = None,
    context: str | None = None,
    audience: str = "general",
    length: str = "standard",
) -> LessonPackage:
    """Flexible inputs: any of topic / scripture / context (≥1 guaranteed by
    the request model). The framework is a starting point the preacher builds on."""
    subject = (topic or "").strip() or (scripture or "").strip() or "the given context"

    parts = ["Prepare a sermon framework."]
    if topic:
        parts.append(f"Topic: {topic}.")
    if scripture:
        parts.append(f"Primary Scripture: {scripture}.")
    if context:
        parts.append(f"Context and occasion: {context}.")
    parts.append(f"Audience: {AUDIENCE_LABEL.get(audience, audience)}.")
    parts.append(f"Length: {LENGTH_LABEL.get(length, length)}.")
    query = " ".join(parts)

    if settings.LOCAL_MODE:
        return _local_sermon(subject, topic, scripture, context, audience, length, query)

    result = pipeline.generate_answer(query, mode="sermon")
    return LessonPackage(
        title=f"Sermon: {subject}",
        theme=topic if scripture and topic else None,
        sections=_split_sections(result["answer"]),
        citations=result["citations"],
        flagged=result["flagged"],
    )


def _split_sections(text: str) -> list[LessonSection]:
    pattern = re.compile(
        r"(?im)^\s*\d*\.?\s*(" + "|".join(re.escape(h) for h in SERMON_HEADINGS) + r")\b[:\-]?\s*$"
    )
    matches = list(pattern.finditer(text))
    if not matches:
        return [LessonSection(heading="Sermon Framework", content=text.strip())]
    sections = []
    for i, m in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        sections.append(
            LessonSection(heading=m.group(1).title(), content=text[m.end():end].strip())
        )
    return sections


# -- LOCAL_MODE composer ------------------------------------------------------
def _excerpt(text: str, n: int = 2) -> str:
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return " ".join(parts[:n]).strip()


def _local_sermon(
    subject: str,
    topic: str | None,
    scripture: str | None,
    context: str | None,
    audience: str,
    length: str,
    query: str,
) -> LessonPackage:
    from app.services.rag.local import backend as lb

    chunks = lb.search(query, mode="sermon", top_k=8)
    if not chunks:
        raise pipeline.NoCorpusResultsError(
            "I was not able to find material on this subject in our sources."
        )

    citations = resolve_citations(chunks)
    marker = {c.chunk_id: i + 1 for i, c in enumerate(chunks)}
    bible = [c for c in chunks if c.source_tier == "bible"]
    doctrine = [c for c in chunks if c.source_tier == "fundamentals"]

    titles = "\n".join(
        f"- {t}"
        for t in [
            f"“{subject}: Light for the Path”",
            f"“Anchored in {subject}”",
            f"“What God Says About {subject}”",
        ]
    )

    intro_chunk = bible[0] if bible else chunks[0]
    occasion = f" Occasion: {context.strip()}" if context else ""
    intro = (
        f"For {AUDIENCE_LABEL.get(audience, audience)} ({LENGTH_LABEL.get(length, length)}).{occasion} "
        f"Open with the reading of **{intro_chunk.metadata.get('reference', subject)}** "
        f"[{marker[intro_chunk.chunk_id]}]: “{_excerpt(intro_chunk.text)}” "
        f"Invite the congregation to consider what this passage reveals about {subject}."
    )

    body_sections: list[LessonSection] = []
    body_sources = (bible[1:4] or chunks[1:4]) or [intro_chunk]
    applications = [
        "Bridge: what does this mean for our daily walk this week?",
        "Bridge: how does this truth change the way we see God?",
        "Bridge: what response does this passage call for today?",
    ]
    for i, c in enumerate(body_sources[:3]):
        body_sections.append(
            LessonSection(
                heading=f"Body Point {i + 1}",
                content=(
                    f"**{c.metadata.get('reference', '')}** [{marker[c.chunk_id]}] — "
                    f"“{_excerpt(c.text, 3)}”\n- {applications[i % len(applications)]}"
                ),
            )
        )

    illustrations = (
        "- Draw an everyday illustration from your community — a farmer, a lamp at night, "
        "a journey on foot — that mirrors the passage above.\n"
        "- In production, this bank is filled with narrative illustrations from the "
        "Ellen G. White corpus (awaiting licensed ingest)."
    )

    anchor = (
        "\n".join(
            f"- {_excerpt(c.text, 2)} ([{c.metadata.get('reference', '')}] [{marker[c.chunk_id]}])"
            for c in doctrine
        )
        or "_Connect this sermon to the relevant Fundamental Belief when preparing._"
    )

    close_chunk = bible[-1] if bible else chunks[-1]
    appeal = (
        f"Return to **{close_chunk.metadata.get('reference', subject)}** "
        f"[{marker[close_chunk.chunk_id]}] as a closing promise. Make one clear, "
        "unhurried appeal, and close with prayer."
    )

    citation_list = "\n".join(f"- [{c.marker}] {c.reference}" for c in citations)

    sections = [
        LessonSection(heading="Title Suggestions", content=titles),
        LessonSection(heading="Introduction", content=intro),
        *body_sections,
        LessonSection(heading="Illustration Bank", content=illustrations),
        LessonSection(heading="Doctrinal Anchor", content=anchor),
        LessonSection(heading="Appeal & Close", content=appeal),
        LessonSection(heading="Full Citation List", content=citation_list),
    ]
    return LessonPackage(
        title=f"Sermon: {subject}",
        theme=topic if scripture and topic else None,
        sections=sections,
        citations=citations,
        flagged=False,
    )
