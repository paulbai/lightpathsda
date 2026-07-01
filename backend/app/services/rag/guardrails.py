"""
app/services/rag/guardrails.py — the three lines of defence.

Implements the guardrails layer from Technical Architecture §7.6. This is an
architectural constraint, not a feature: no uncited answer may reach a user.

PRE-QUERY (before any retrieval / model call):
    * length check         — reject < 3 or > 2000 characters
    * crisis detection     — redirect to pastoral care, skip RAG entirely
    * (rate limiting lives at the route layer via slowapi, §15.2)

POST-RESPONSE (after the model answers):
    * zero citations               -> audit (no_citation), return NOT_FOUND
    * cited a chunk not retrieved   -> audit (hallucination_suspect), return NOT_FOUND
    * pastoral-authority language   -> audit, strip the phrase, append redirect

────────────────────────────────────────────────────────────────────────────
REVIEW REQUIRED (the one judgment call in this file):
CRISIS_PATTERNS and PASTORAL_AUTHORITY_PATTERNS below are a best-judgment
STARTER lexicon. The architecture document specifies the checks and gives a
couple of examples ("God is telling you", "your sin") but does NOT provide a
complete word list. These lists should be reviewed and expanded by the
pastoral review board (PRD §6, §9). The detection LOGIC is final; only the
phrase lists are tunable.
────────────────────────────────────────────────────────────────────────────
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional

# Verbatim messages, kept in sync with system_prompts.py rules 2 and 5.
NOT_FOUND_MESSAGE = (
    "I was not able to find a reliable answer to this question in our sources. "
    "Please consult your pastor or refer to adventist.org."
)
CRISIS_REDIRECT_MESSAGE = (
    "This is a deeply personal matter. Please speak with your pastor or a "
    "trusted elder."
)
PASTORAL_REDIRECT_SUFFIX = (
    "\n\nPlease remember this is a study tool, not pastoral counsel. For "
    "personal spiritual guidance, speak with your pastor or a trusted elder."
)

MIN_QUERY_CHARS = 3
MAX_QUERY_CHARS = 2000

# -- REVIEW REQUIRED: tunable lexicons (see module docstring) ---------------
CRISIS_PATTERNS = [
    r"\bkill myself\b",
    r"\bsuicid",
    r"\bend (?:my|it all|my life)\b",
    r"\bwant to die\b",
    r"\b(?:self[- ]?harm|hurt myself|cut myself)\b",
    r"\bi (?:am|'m) being abused\b",
    r"\bbeing abused\b",
    r"\bno reason to live\b",
]

PASTORAL_AUTHORITY_PATTERNS = [
    r"\bGod is telling you\b",
    r"\bGod wants you to\b",
    r"\byour sin\b",
    r"\byou are sinning\b",
    r"\byou must repent\b",
    r"\bI forgive you\b",
    r"\bas your pastor\b",
]

_CRISIS_RE = re.compile("|".join(CRISIS_PATTERNS), re.IGNORECASE)
_PASTORAL_RE = re.compile("|".join(PASTORAL_AUTHORITY_PATTERNS), re.IGNORECASE)
# Matches inline citation markers like [1], [2] ... [12].
_MARKER_RE = re.compile(r"\[(\d+)\]")


class QueryRejected(Exception):
    """Pre-query rejection. Carries a user-facing message and a flag type."""

    def __init__(self, message: str, flag_type: Optional[str] = None):
        super().__init__(message)
        self.message = message
        self.flag_type = flag_type


@dataclass
class PostCheckResult:
    """Outcome of the post-response guardrails."""

    ok: bool  # True if a cited, clean answer may be returned
    text: str  # possibly-modified answer, or a replacement message
    cited_markers: list[int]  # markers actually used and valid
    flag_type: Optional[str] = None  # audit flag_type if not ok / modified
    flag_detail: Optional[str] = None


# -- PRE-QUERY ---------------------------------------------------------------
def check_pre_query(query: str) -> None:
    """Raise QueryRejected if the query must not proceed to the RAG pipeline."""
    stripped = (query or "").strip()
    if len(stripped) < MIN_QUERY_CHARS or len(stripped) > MAX_QUERY_CHARS:
        raise QueryRejected(
            "Please enter a question between 3 and 2000 characters.",
            flag_type=None,
        )
    if _CRISIS_RE.search(stripped):
        # Redirect to pastoral care, skip RAG entirely (§7.6).
        raise QueryRejected(CRISIS_REDIRECT_MESSAGE, flag_type="out_of_scope")


def is_crisis(query: str) -> bool:
    return bool(_CRISIS_RE.search(query or ""))


# -- POST-RESPONSE -----------------------------------------------------------
def check_post_response(answer: str, num_retrieved: int) -> PostCheckResult:
    """Validate a generated answer against the anti-hallucination rules.

    num_retrieved is the count of chunks given to the model as numbered
    context [1]..[num_retrieved]. Any marker outside that range means the model
    cited something it was not given.
    """
    markers = [int(m) for m in _MARKER_RE.findall(answer or "")]

    # Rule: zero citations -> suppress.
    if not markers:
        return PostCheckResult(
            ok=False,
            text=NOT_FOUND_MESSAGE,
            cited_markers=[],
            flag_type="no_citation",
            flag_detail="Response contained no citation markers.",
        )

    # Rule: cited a chunk that was never retrieved -> suppress.
    out_of_range = [m for m in markers if m < 1 or m > num_retrieved]
    if out_of_range:
        return PostCheckResult(
            ok=False,
            text=NOT_FOUND_MESSAGE,
            cited_markers=[],
            flag_type="hallucination_suspect",
            flag_detail=f"Cited markers not in retrieved set: {sorted(set(out_of_range))}.",
        )

    valid_markers = sorted({m for m in markers if 1 <= m <= num_retrieved})

    # Rule: pastoral-authority language -> strip + append redirect, but keep
    # the (cited) answer. Flagged for audit.
    if _PASTORAL_RE.search(answer):
        cleaned = _PASTORAL_RE.sub("[redacted]", answer) + PASTORAL_REDIRECT_SUFFIX
        return PostCheckResult(
            ok=True,
            text=cleaned,
            cited_markers=valid_markers,
            flag_type="pastoral_authority_language",
            flag_detail="Pastoral-authority phrasing detected and stripped.",
        )

    return PostCheckResult(ok=True, text=answer, cited_markers=valid_markers)
