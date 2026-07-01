"""
app/services/features/sabbath_school.py — Sabbath School lesson package generator.

Produces the 6-section package from PRD §5.4.2:
    Lesson Outline / Scripture Map / Ellen White Spotlight /
    Discussion Questions / Common Misconceptions / Closing Appeal

Two paths, same LessonPackage shape:
  * production — Claude via the RAG pipeline (mode "sabbath_school",
    SABBATH_SCHOOL_PROMPT, sources [bible, egw]); the labelled output is split
    into sections.
  * LOCAL_MODE — an extractive composer: real retrieved Scripture + sources for
    the citation-backed sections, with templated questions/misconceptions/appeal
    (the offline engine has no generative model). Clearly a demo approximation.
"""

from __future__ import annotations

import re

from app.config import settings
from app.models.response import LessonPackage, LessonSection
from app.services.rag import pipeline
from app.services.rag.citation_resolver import resolve_citations

CANONICAL_HEADINGS = [
    "LESSON OUTLINE",
    "SCRIPTURE MAP",
    "ELLEN WHITE SPOTLIGHT",
    "DISCUSSION QUESTIONS",
    "COMMON MISCONCEPTIONS",
    "CLOSING APPEAL",
]


def generate_lesson(lesson_title: str, quarterly_theme: str | None = None) -> LessonPackage:
    theme_clause = f" Quarterly theme: {quarterly_theme}." if quarterly_theme else ""
    query = f"Sabbath School lesson on '{lesson_title}'.{theme_clause}"

    if settings.LOCAL_MODE:
        return _local_lesson(lesson_title, quarterly_theme, query)

    result = pipeline.generate_answer(query, mode="sabbath_school")
    return LessonPackage(
        title=lesson_title,
        theme=quarterly_theme,
        sections=_split_sections(result["answer"]),
        citations=result["citations"],
        flagged=result["flagged"],
    )


# -- production: split Claude's labelled output into sections -----------------
def _split_sections(text: str) -> list[LessonSection]:
    """Slice the model's output on the canonical numbered headers."""
    pattern = re.compile(
        r"(?im)^\s*\d*\.?\s*(" + "|".join(re.escape(h) for h in CANONICAL_HEADINGS) + r")\b[:\-]?\s*$"
    )
    matches = list(pattern.finditer(text))
    if not matches:
        return [LessonSection(heading="Lesson Package", content=text.strip())]

    sections: list[LessonSection] = []
    for i, m in enumerate(matches):
        heading = m.group(1).title()
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        sections.append(LessonSection(heading=heading, content=text[start:end].strip()))
    return sections


# -- LOCAL_MODE: extractive + templated composer -----------------------------
def _excerpt(text: str, n: int = 2) -> str:
    parts = re.split(r"(?<=[.!?])\s+", text.strip())
    return " ".join(parts[:n]).strip()


def _local_lesson(lesson_title: str, quarterly_theme: str | None, query: str) -> LessonPackage:
    from app.services.rag.local import backend as lb

    chunks = lb.search(query, mode="qa", top_k=8)
    if not chunks:
        raise pipeline.NoCorpusResultsError(
            "I was not able to find material on this topic in our sources."
        )

    citations = resolve_citations(chunks)
    marker = {c.chunk_id: i + 1 for i, c in enumerate(chunks)}
    scripture = [c for c in chunks if c.source_tier == "bible"]
    spotlight = [c for c in chunks if c.source_tier in ("egw", "fundamentals")]

    outline = "\n".join(
        f"- {item}"
        for item in [
            f"Opening: introduce the theme of {lesson_title}.",
            "What Scripture teaches (see the Scripture Map below).",
            "Insights from the Spirit of Prophecy and the Fundamental Beliefs.",
            "Personal and practical application for the week.",
            "Discussion and reflection as a class.",
        ]
    )

    scripture_map = "\n".join(
        f"- **{c.metadata.get('reference', c.chunk_id)}** — {_excerpt(c.text)} [{marker[c.chunk_id]}]"
        for c in scripture
    ) or "_No Scripture passages matched in the local sample corpus._"

    spotlight_md = "\n".join(
        f"- {_excerpt(c.text, 3)} ([{c.metadata.get('reference', '')}] [{marker[c.chunk_id]}])"
        for c in spotlight
    ) or "_The full Ellen G. White corpus is added in production; local mode shows belief summaries when available._"

    questions = "\n".join(
        f"{i}. {q}"
        for i, q in enumerate(
            [
                f"What stands out to you most about {lesson_title}?",
                f"Which Scripture passage above speaks most directly to {lesson_title}?",
                "How does this teaching reveal God's character?",
                "What might make this truth difficult to accept or live out?",
                "How would you explain this to someone new to the faith?",
                "What practical step can you take this week in response?",
                "Where do you see this theme elsewhere in Scripture?",
                "What question do you still have that you'd like to study further?",
            ],
            start=1,
        )
    )

    misconceptions = "\n".join(
        f"- {m}"
        for m in [
            f"That {lesson_title} is merely a tradition rather than grounded in Scripture — the passages above show otherwise.",
            "That this teaching is about earning salvation rather than responding to grace.",
            "That it applies only to a past era and not to believers today.",
        ]
    )

    appeal = (
        f"As we close, invite the class to reflect quietly on {lesson_title}. "
        "Encourage one concrete response this week, and close with prayer, "
        "thanking God for the light of His Word."
    )

    sections = [
        LessonSection(heading="Lesson Outline", content=outline),
        LessonSection(heading="Scripture Map", content=scripture_map),
        LessonSection(heading="Ellen White Spotlight", content=spotlight_md),
        LessonSection(heading="Discussion Questions", content=questions),
        LessonSection(heading="Common Misconceptions", content=misconceptions),
        LessonSection(heading="Closing Appeal", content=appeal),
    ]
    return LessonPackage(
        title=lesson_title, theme=quarterly_theme, sections=sections,
        citations=citations, flagged=False,
    )
