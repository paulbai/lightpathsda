"""
app/models/request.py — inbound request bodies.

device_id is NEVER taken from the request body — it comes only from the
validated X-Device-ID header via the get_device_id dependency.
"""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

from app.models.domain import FeatureMode


class DeviceRegisterRequest(BaseModel):
    """POST /device/register — body is the client-generated id + optional name."""

    device_id: str
    display_name: str = "Friend"


class DeviceNameRequest(BaseModel):
    """PATCH /device/name."""

    display_name: str = Field(min_length=1, max_length=120)


class ChatRequest(BaseModel):
    """POST /chat and GET /chat/stream query payload."""

    query: str = Field(min_length=3, max_length=2000)
    session_id: Optional[str] = None
    mode: FeatureMode = "qa"


class SabbathSchoolRequest(BaseModel):
    """POST /sabbath-school/generate."""

    lesson_title: str = Field(min_length=2, max_length=200)
    quarterly_theme: Optional[str] = Field(default=None, max_length=200)


class SermonRequest(BaseModel):
    """POST /sermon/generate (PRD §5.5.2, flexible inputs).

    The preacher may bring a topic, a Scripture passage, freeform context
    (occasion, congregation situation), or any combination — at least one of
    the three is required.
    """

    topic: Optional[str] = Field(default=None, max_length=200)
    scripture: Optional[str] = Field(default=None, max_length=200)
    context: Optional[str] = Field(default=None, max_length=800)
    audience: Literal[
        "general", "youth", "children", "new_members", "prayer_meeting"
    ] = "general"
    length: Literal["short", "standard", "extended"] = "standard"

    @model_validator(mode="after")
    def _require_some_input(self) -> "SermonRequest":
        if not any(
            (v or "").strip() for v in (self.topic, self.scripture, self.context)
        ):
            raise ValueError("Provide a topic, a Scripture passage, or some context.")
        return self


class FeedbackRequest(BaseModel):
    """POST /chat/feedback — thumbs up/down on an assistant message."""

    message_id: str
    rating: Literal["up", "down"]


class ReminderRequest(BaseModel):
    """POST /notifications/reminder."""

    calendar_event_id: str
