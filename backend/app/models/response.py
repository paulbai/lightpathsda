"""
app/models/response.py — outbound response shapes.

All endpoints wrap their payload in APIResponse (Technical Architecture §6.4).
"""

from __future__ import annotations

from typing import Generic, Optional, TypeVar

from pydantic import BaseModel

from app.models.domain import Citation

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    success: bool
    data: Optional[T] = None
    error: Optional[str] = None
    meta: Optional[dict] = None


class ChatResponse(BaseModel):
    """Payload for POST /chat (non-streaming)."""

    session_id: str
    message_id: Optional[str] = None
    answer: str
    citations: list[Citation] = []
    flagged: bool = False


class LessonSection(BaseModel):
    """One labelled section of a generated output (heading + markdown body)."""

    heading: str
    content: str


class LessonPackage(BaseModel):
    """Payload for POST /sabbath-school/generate (PRD §5.4.2)."""

    title: str
    theme: Optional[str] = None
    sections: list[LessonSection] = []
    citations: list[Citation] = []
    flagged: bool = False
