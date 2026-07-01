"""
app/jobs/notification_dispatch.py — Railway Cron, daily 08:00 UTC.

TODO (Phase 3, Technical Architecture §11):
  Query event_reminders WHERE remind_at <= NOW() AND is_sent = FALSE.
  For each: send Web Push to the device's push_subscriptions, then set
  is_sent = TRUE, sent_at = NOW(). Uses app.services.notification_service.

Entrypoint: `python -m app.jobs.notification_dispatch` (Railway Cron).
"""

from __future__ import annotations


def main() -> None:
    raise NotImplementedError("notification_dispatch — implemented in Phase 3")


if __name__ == "__main__":
    main()
