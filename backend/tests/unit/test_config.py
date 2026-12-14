"""Configuration safety checks for production-only security controls."""

import pytest
from pydantic import ValidationError

from app.config import Settings


def test_production_rejects_process_local_rate_limit_storage():
    with pytest.raises(ValidationError, match="RATE_LIMIT_STORAGE_URI"):
        Settings(
            FASTAPI_ENV="production",
            LOCAL_MODE=False,
            RATE_LIMIT_STORAGE_URI="memory://",
        )
