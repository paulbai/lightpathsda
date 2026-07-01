"""
app/models/domain.py — internal domain models shared across services.

These are not request/response shapes (see request.py / response.py) but the
core objects the RAG pipeline produces and passes between its stages.
"""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

SourceTier = Literal["bible", "egw", "church_manual", "fundamentals"]
Confidence = Literal["high", "medium", "partial"]
FeatureMode = Literal["qa", "sabbath_school", "sermon", "onboarding"]


class RetrievedChunk(BaseModel):
    """A single passage returned from Pinecone (post-rerank, post-threshold)."""

    chunk_id: str
    text: str
    score: float  # cosine similarity in [0, 1]
    source_tier: SourceTier
    metadata: dict = Field(default_factory=dict)


class Citation(BaseModel):
    """One entry in the Chain of Evidence (Technical Architecture §7.5)."""

    marker: int
    source_tier: str  # "bible" | "egw" | "church_manual" | "fundamentals"
    reference: str  # "John 14:1-3 (KJV)" or "Desire of Ages, p.231"
    excerpt: str  # 1-3 sentence excerpt
    confidence: Confidence
    full_source_url: Optional[str] = None


class ChatTurn(BaseModel):
    """A prior conversation turn passed back in for multi-turn context."""

    role: Literal["user", "assistant"]
    content: str
