"""
app/jobs/audit_export.py — Railway Cron, monthly.

TODO (Technical Architecture §2.5, PRD §6 "audited monthly"):
  Export the month's audit_logs (flagged/suppressed responses) for the pastoral
  review board, and optionally email a summary via Resend (admin only).

Entrypoint: `python -m app.jobs.audit_export` (Railway Cron).
"""

from __future__ import annotations


def main() -> None:
    raise NotImplementedError("audit_export — implemented later")


if __name__ == "__main__":
    main()
