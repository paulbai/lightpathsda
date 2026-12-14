# LightPath SDA — local engineering runbook

## Scope and invariants

- Frontend lives in `frontend/`; FastAPI backend lives in `backend/`.
- Do not introduce user accounts. Device-scoped data uses client-generated
  `X-Device-ID`; only `/admin` uses `X-Admin-Token`.
- Preserve the offline-first Bible and library assets under `frontend/public/`.

## Local verification

- Frontend: `cd frontend && npm run dev` (port 3000 by default), then
  `npm run type-check && npm run build`.
- Backend: `cd backend && source venv/bin/activate && LOCAL_MODE=true uvicorn
  app.main:app --reload --port 8000 --host 0.0.0.0`; tests use
  `python -m pytest -q`.
- `frontend/lib/api/client.ts` automatically targets port 8000 when the app is
  served over local HTTP, so run both services for interaction testing.

## Design and assets

- Design source of truth: `frontend/styles/globals.css` and
  `frontend/tailwind.config.ts`. Keep semantic tokens rather than scattering
  colors through components.
- Static brand assets are in `frontend/public/` and generated app icons live
  in `frontend/app/`. Keep `public/og.png` at 1200×630.
- Check responsive behavior at 375px, 768px, and 1440px before handoff.

## Repository workflow

- Do not commit unless the user explicitly asks.
- Never reset or discard existing worktree changes without explicit approval.
