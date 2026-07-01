"""
app/api/v1/device.py — device identity endpoints.

POST /device/register  — no X-Device-ID required (the id is in the body; this
                         is the first call a brand-new device makes).
PATCH /device/name     — requires a valid X-Device-ID.

This is the entire "account" system: there is no register/login, only an
upsert of a client-generated UUID.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.db.queries import devices as devices_q
from app.dependencies import UUID_PATTERN, get_device_id
from app.models.request import DeviceNameRequest, DeviceRegisterRequest
from app.models.response import APIResponse

router = APIRouter(prefix="/device", tags=["device"])


@router.post("/register", response_model=APIResponse)
def register_device(body: DeviceRegisterRequest) -> APIResponse:
    """Upsert a device row on first visit. The device_id is generated client-side."""
    if not UUID_PATTERN.match(body.device_id):
        raise HTTPException(status_code=400, detail="device_id must be a valid UUID v4")
    row = devices_q.upsert_device(body.device_id, body.display_name)
    return APIResponse(success=True, data=row)


@router.patch("/name", response_model=APIResponse)
def update_name(
    body: DeviceNameRequest,
    device_id: str = Depends(get_device_id),
) -> APIResponse:
    """Update the display name for the calling device."""
    row = devices_q.update_display_name(device_id, body.display_name.strip())
    if row is None:
        raise HTTPException(status_code=404, detail="Device not found")
    return APIResponse(success=True, data=row)
