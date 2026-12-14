# LightPath SDA

> *"Thy word is a lamp unto my feet, and a light unto my path." — Psalm 119:105*

An AI-powered Seventh-day Adventist knowledge platform for users in Sierra
Leone and West Africa. Doctrinally reliable, scripture-grounded Q&A over a
closed corpus (Ellen G. White, the Bible, the Church Manual, the 28
Fundamental Beliefs), plus study tools and the GC calendar.

**No accounts. No login. No passwords.** Identity is an anonymous `device_id`
(UUID v4) stored in `localStorage` and sent as the `X-Device-ID` header. See
the [Technical Architecture](../files/LightPath_SDA_Technical_Architecture.md)
§9 and the [PRD](../files/LightPath_SDA_PRD_MVP_v1.md) §5.0.

## Monorepo layout

```
lightpath-sda/
├── backend/    FastAPI (Python 3.11) — RAG pipeline, device + chat API, calendar
├── frontend/   Next.js 14 (App Router) — welcome, chat, calendar  [in progress]
└── corpus/     Source licensing notes + restricted source files
```

## Local dev mode — zero setup, no keys

Run the whole app with **no** OpenAI / Pinecone / Anthropic / Supabase. A local
in-memory vector search over a small public-domain sample corpus (KJV + brief
Fundamental Belief summaries), an extractive (non-LLM) answer generator, and an
in-memory database stand-in power a fully working `chat → Chain of Evidence`
flow and the calendar.

```bash
cd backend
python3 -m venv venv && source venv/bin/activate   # macOS uses python3
pip install -r requirements-local.txt              # slim deps; no torch/weasyprint
LOCAL_MODE=true uvicorn app.main:app --reload --port 8000
# then, in frontend/: npm run dev   (NEXT_PUBLIC_API_URL defaults to :8000)
```

Try: "Why do Adventists worship on Saturday?" → a cited answer with sources.
Out-of-corpus questions return the honest "not found" message; crisis language
is redirected to pastoral care. (Local retrieval is lexical TF-IDF — a
demonstration of the architecture, not the production dense-embedding pipeline.)

## Backend — production quick start

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env            # fill in secrets (LOCAL_MODE=false)

npx supabase db push              # apply migrations 001–010
python scripts/seed/seed_calendar.py
python scripts/seed/seed_study_tracks.py
# Phase 0 corpus — KJV is public domain and ready now (needs OpenAI+Pinecone keys):
python scripts/ingest/fetch_kjv.py            # download 66 KJV books (no key)
python scripts/ingest/ingest_bible.py         # embed + upsert to Pinecone 'bible-kjv'
# (EGW / NKJV / Church Manual ingest await licensing — see corpus/README.md)

uvicorn app.main:app --reload --port 8000
```

Before a production deploy, set `RATE_LIMIT_STORAGE_URI` to shared Redis and
restrict `FORWARDED_ALLOW_IPS` to the hosting provider's trusted ingress
addresses. The backend will not start in production with process-local limiter
storage.

Health check: `GET /health`. API base: `/api/v1`.

## Key invariants (never break — Technical Architecture §18.4)

1. Every chat response has ≥1 citation, or it is suppressed + audited.
2. `SUPABASE_SERVICE_ROLE_KEY` never appears in any `NEXT_PUBLIC_*` var or frontend file.
3. System prompts live only in `app/services/rag/system_prompts.py`.
4. All SQL lives in `db/migrations/` or `db/queries/`.
5. Every user-data query filters `WHERE device_id = $1`.
6. Calendar + study-track / onboarding listings are fully public.
7. No user login, registration, or auth middleware on user routes; `/admin/login`
   exchanges the administrator secret for a short-lived HttpOnly session.
8. Fonts self-hosted in `/public/fonts/` — never from a CDN.
```
```
