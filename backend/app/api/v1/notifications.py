"""
app/api/v1/notifications.py — event reminders (device-scoped).

  POST   /notifications/reminder           set a 7-days-before reminder
  DELETE /notifications/reminder/{id}      clear it

Reminder persistence is implemented here; Web Push delivery (VAPID + pywebpush)
runs in the daily cron (app/jobs/notification_dispatch.py) — Phase 3.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.db.queries import notifications as notifications_q
from app.dependencies import get_device_id
from app.models.request import ReminderRequest
from app.models.response import APIResponse
from app.services import notification_service

router = APIRouter(prefix="/notifications", tags=["notifications"])


class PushSubscribeRequest(BaseModel):
    endpoint: str
    p256dh_key: str
    auth_key: str


@router.post("/subscribe", response_model=APIResponse)
def subscribe(
    body: PushSubscribeRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    """Store a Web Push subscription. Delivery activates once VAPID keys are
    configured and the app is served over HTTPS (Technical Architecture §11)."""
    row = notifications_q.upsert_push_subscription(
        device_id, body.endpoint, body.p256dh_key, body.auth_key
    )
    return APIResponse(success=True, data=row)


@router.post("/reminder", response_model=APIResponse)
def set_reminder(
    body: ReminderRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    reminder = notification_service.create_reminder(device_id, body.calendar_event_id)
    if reminder is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return APIResponse(success=True, data=reminder)


@router.delete("/reminder/{calendar_event_id}", response_model=APIResponse)
def clear_reminder(
    calendar_event_id: str,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    notification_service.remove_reminder(device_id, calendar_event_id)
    return APIResponse(success=True, data={"cleared": True})
