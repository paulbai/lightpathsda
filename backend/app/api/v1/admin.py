"""
app/api/v1/admin.py — admin endpoints. Gated by require_admin (X-Admin-Token).

  GET    /admin/calendar                list events (any year)
  POST   /admin/calendar                create event
  PATCH  /admin/calendar/{id}           update event
  DELETE /admin/calendar/{id}           delete event
  GET    /admin/audit                   pastoral review queue (pending)
  POST   /admin/audit/{id}/resolve      resolve / escalate with note

Still no user accounts — a single static token (Technical Architecture §9.3).
"""

from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

from app.db.queries import audit as audit_q
from app.db.queries import calendar as calendar_q
from app.dependencies import require_admin
from app.models.response import APIResponse

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

CATEGORIES = ("prayer", "youth", "mission", "health", "stewardship", "family", "education")


class AdminEventRequest(BaseModel):
    event_year: int
    event_date_start: str  # YYYY-MM-DD
    event_date_end: Optional[str] = None
    title: str = Field(min_length=2, max_length=200)
    description: Optional[str] = None
    category: Literal["prayer", "youth", "mission", "health", "stewardship", "family", "education"]
    is_offering: bool = False
    offering_destination: Optional[str] = None
    external_url: Optional[str] = None


class AuditResolveRequest(BaseModel):
    review_status: Literal["resolved", "escalated"]
    review_note: Optional[str] = Field(default=None, max_length=2000)


@router.get("/calendar", response_model=APIResponse)
def list_calendar(year: Optional[int] = Query(None)) -> APIResponse:
    events = calendar_q.list_events(year=year)
    return APIResponse(success=True, data=events, meta={"count": len(events)})


@router.post("/calendar", response_model=APIResponse)
def create_calendar_event(body: AdminEventRequest) -> APIResponse:
    event = calendar_q.create_event(body.model_dump())
    return APIResponse(success=True, data=event)


@router.patch("/calendar/{event_id}", response_model=APIResponse)
def update_calendar_event(event_id: str, body: AdminEventRequest) -> APIResponse:
    updated = calendar_q.update_event(event_id, body.model_dump())
    if updated is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return APIResponse(success=True, data=updated)


@router.delete("/calendar/{event_id}", response_model=APIResponse)
def delete_calendar_event(event_id: str) -> APIResponse:
    calendar_q.delete_event(event_id)
    return APIResponse(success=True, data={"deleted": True})


@router.get("/audit", response_model=APIResponse)
def list_audit(status: str = Query("pending")) -> APIResponse:
    logs = audit_q.list_audit_logs(review_status=status)
    return APIResponse(success=True, data=logs, meta={"count": len(logs)})


@router.post("/audit/{audit_id}/resolve", response_model=APIResponse)
def resolve_audit(audit_id: str, body: AuditResolveRequest) -> APIResponse:
    updated = audit_q.resolve_audit_log(audit_id, body.review_status, body.review_note)
    if updated is None:
        raise HTTPException(status_code=404, detail="Audit entry not found")
    return APIResponse(success=True, data=updated)
