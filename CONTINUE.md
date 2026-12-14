# LightPath SDA — Session Handoff (CONTINUE.md)

> **Read this first in a new session.** Full project state, the shipped design
> system, the deploy runbook, and every hard-won gotcha. Persistent memory
> points here.
>
> **Last updated: 2026-12-14**, on the deploy of the bone/copper redesign +
> admin-cookie auth. Everything below reflects what is actually on `main` and
> in production as of that date.

---

## 1. What this project is

**LightPath SDA** — AI-powered Seventh-day Adventist knowledge platform for
Sierra Leone / West Africa. **No accounts ever**: identity = client-generated
`device_id` (UUID v4) in localStorage, sent as `X-Device-ID`; every user-data
query filters by it. Only `/admin` is gated. Source-of-truth docs:
`../files/LightPath_SDA_PRD_MVP_v1.md` + `_Technical_Architecture.md`.

## 2. Live URLs & repos

| Thing | Where |
|---|---|
| **Production app** | https://lightpathsda.vercel.app (Vercel project `lightpathsda`, root = `frontend/`) |
| **Production API** | https://lightpath-sda-api.vercel.app (Vercel project `lightpath-sda-api`, root = repo root, Python fn `api/index.py`, LOCAL_MODE) |
| Vercel team (personal) | `paulbais-projects` / `team_IhW7v7XpjC4LldSYAYWmPQ43` — **never** use `--scope paulbai` (rejected) or org `open-hubb` |
| **Public repo** | github.com/paulbai/lightpathsda (git remote `public`) |
| Private repo | github.com/paulbai/lightpath-sda (git remote `origin`) — **push BOTH remotes every time** |
| Local run | backend: `cd backend && source venv/bin/activate && LOCAL_MODE=true uvicorn app.main:app --reload --port 8000 --host 0.0.0.0` · frontend: `cd frontend && npm run dev`. Phone on same WiFi: `http://<mac-ip>:3000` (apiBase auto-targets `<hostname>:8000` on http). |
| Deploy | `npx vercel deploy --prod --yes` from `frontend/` (app) or repo root (API). **Never pipe deploy output through `grep -m1`** (SIGPIPE killed a deploy once). |
| Dev-server preview | `.claude/launch.json` defines `lightpath-frontend` (npm run dev, cwd `frontend`, port 3000). |

## 3. Everything already built & live (all verified)

- **Home "hub"**: hero verse scene (24 KJV verses, 60s auto-advance, swipe,
  daily rotation, share-as-image via canvas, TTS listen), Sabbath chip
  (**Fri 18:00 → Sat 18:00 window** — user's explicit rule; countdown ≤26h),
  editorial tile groups ("Open the Word" / "Carry it Forward") with a featured
  Bible card and count badges, upcoming-events strip, floating dark dock.
- **Bible**: full KJV + WEB (public domain), 66 books each in
  `frontend/public/bible/{kjv,web}/`, edition toggle, offline via SW,
  continue-reading, TTS. Manifest: `lib/data/bible-manifest.ts` (generated).
- **Library**: all groups collapsible; **EGW in-app**: The Great Controversy
  (42 ch) + Education (35 ch) full texts (Project Gutenberg, public domain) in
  `frontend/public/library/egw/<slug>/<n>.json` + generated
  `lib/data/egw-manifest.ts`; reader at `/library/egw/[book]/[chapter]` w/ TTS,
  position, offline. Other EGW titles → egwwritings.org links. 28 Beliefs
  (app-written summaries, ⚠️ flagged for pastoral review) accordion. Church
  Manual = © GC, linked only.
- **Ask (chat)**: SSE streaming w/ retrieval gated pre-token, Chain of Evidence
  citations, 👍/👎 rating (KPI), history restored on reload, crisis redirect +
  anti-hallucination suppression + audit_logs.
- **Sabbath School**: current official quarter **Q3-2026 "First and Second
  Corinthians"** (13 week chips, this-week highlight, tap→prefill) from the
  open Adventech API (`sabbath-school.adventech.io/api/v2/en/quarterlies/…`,
  `-er` = Easy Reading). Data: `lib/data/sabbath-quarter.ts` (**refresh
  quarterly — this is now stale, see §8**). 6-section cited lesson package;
  edit/reorder/delete sections; copy/save/print.
- **Sermon Builder**: flexible inputs — topic / scripture / context, any ≥1
  (model_validator). Local extractive composer + production Claude path.
- **New Believer Path**: 9 interactive stages (content in
  `lib/data/onboarding-content.ts`, ⚠️ pastoral review), reflections on-device
  **only** (see migration 010), progress mirrored to backend, printable
  certificate.
- **Study Plans** (8 tracks), **Prayer** (answered section), **Journal**,
  **Saved** (lessons+sermons, editable), **Calendar** (56 events 2026, filters,
  reminders persisted server-side), **Admin** (calendar CRUD + audit queue).
- **PWA/marketing**: icons/OG generated from SVG via `qlmanage` + `sips`
  (Playwright/Chrome NOT installed), full OG/Twitter meta, per-route titles
  (11 segment layouts), manifest, **SW v5**.
- **Backend**: FastAPI, migrations through **010**, LOCAL_MODE (in-memory DB
  `app/db/memory_client.py` + lexical RAG `services/rag/local/`), **62 tests**
  (`cd backend && venv/bin/pytest -q`).
- **Frontend tests**: vitest, **10 tests / 6 files** (`cd frontend && npm test`).
  ESLint is on the **flat config** (`eslint.config.mjs`; the old
  `.eslintrc.json` is deleted).
- KJV Pinecone ingest script ready (`backend/scripts/ingest/fetch_kjv.py` +
  `ingest_bible.py --dry-run` works keyless).

## 4. Design system — "archival bone paper + oxidised copper" (CURRENT)

Shipped 2026-12-14. This **supersedes** the earlier "Lamplit Night" (dark) and
"Morning Mercies" (pastel dawn) themes. Do not resurrect either; the pastel
`pastel.*` Tailwind tokens have been deleted.

### 4.1 Tokens (`frontend/styles/globals.css`)

CSS vars are **RGB triplets**, not hex — `tailwind.config.ts` maps them through
`rgb(var(--x) / <alpha-value>)`, and a hex string silently kills every `/NN`
alpha modifier (gotcha 7).

```css
--ink: 25 39 45;        /* #19272D  headings, text on light, text on copper */
--body: 59 72 73;       /* #3B4849  body copy */
--muted: 84 96 95;      /* #54605F  secondary (AA-tuned, do not lighten) */
--gold: 190 126 55;     /* #BE7E37  FILLS AND GLOWS ONLY — never text */
--amber: 115 67 27;     /* #73431B  copper INK: gold-family text/icons */
--deep: 250 246 238;    /* #FAF6EE  text on ink/copper pills */
--canvas-0: #ece6db;    /* archival bone paper */
--paper: 255 252 246;  --paper-low: 238 230 216;  --rule: 161 146 120;
--river: 53 95 110;    --leaf: 83 109 92;         --clay: 161 81 65;
```

Body background is `linear-gradient(180deg, #f7f2e9 0%, var(--canvas-0) 100%)`,
so `themeColor` = `#F7F2E9` (page top) and manifest `background_color` =
`#ECE6DB` (splash). Keep those three in step.

### 4.2 The two-part token rule (the load-bearing idea)

On a pale canvas a mid-tone accent **cannot carry text**. Every accent is a
pair: a mid-tone for fills/tints and a deep ink for any text, icon or dot on
a light surface.

- gold → `brand.gold` (fill) + `brand.amber` (ink)
- the 7 calendar categories → `category.<name>` (fill) + `category.<name>-ink`
- feature-tile accents → `ACCENTS` map in `FeatureTiles.tsx`
  (`surface` tint / `icon` ink / `line` rule)

### 4.3 Primary button

`.btn-gold` is `linear-gradient(180deg, #eec075 0%, #d59a54 100%)` with
`#43300F` text — worst case **5.14:1**. It was previously
`#d59a54 → #ad6426`, which put the text at **2.77:1** over the lower half of
the gradient. **A contrast audit that composites `background-color` cannot see
this** — gradients are a `background-image`, so the element is skipped. Check
gradient-backed text by hand (sample the gradient at 0/25/50/75/100%).

### 4.4 Verification harness (reuse it)

The contrast audit lives at `/private/tmp/.../scratchpad/audit.js` in the
session that wrote it; re-create it as needed. Shape:

1. Walk ancestors compositing `background-color` over the known canvas
   `[236,230,219]`. **Stop at BODY/HTML** or `body`'s own gradient makes every
   element bail (gotcha 16).
2. Skip any element whose ancestor chain has a non-`none` `background-image`;
   count them and check those separately by hand.
3. Require 4.5:1, or 3:1 when `fontSize ≥ 24px` or `≥18.66px && weight ≥ 700`.
4. Drive all routes **without reloading** by clicking the sidebar `a[href]`
   links — client-side nav keeps your injected `window.__audit` alive. A full
   `navigate` wipes it and you re-inject every time.
5. Run at **375 / 768 / 1440**. Also assert
   `documentElement.scrollWidth <= innerWidth + 1`.

Last run (2026-12-14): **0 failures on 12 routes × 3 widths**, no horizontal
scroll anywhere.

## 5. Admin authentication (changed — read before touching `/admin`)

The old `?token=…` URL scheme is **gone**. Current design:

- `POST /api/admin/session` takes `{token}`, compares it to
  `ADMIN_SECRET_TOKEN` in constant time, and sets `lp_admin_session` —
  **HttpOnly, SameSite=Strict, Secure in prod, 8h TTL**, value
  `<issuedAt>.<HMAC-SHA256(issuedAt, secret) base64url>`.
- `DELETE` on the same route clears it.
- `frontend/proxy.ts` (**replaces the deleted `middleware.ts`**) gates
  `/admin/:path*`, bypassing only `/admin/login`.
- `lib/admin-session.ts` is **Web Crypto only**, so the same code runs in the
  route handler and in the Edge proxy.
- Backend `require_admin` accepts **either** the signed cookie **or** an
  `X-Admin-Token` header (for scripts), using `hmac.compare_digest`.

**Everything fails closed**: with `ADMIN_SECRET_TOKEN` unset, `verifyAdminSession`
and `adminSecretsMatch` both return `false`, so `/admin/*` 403s and login can
never mint a session. That is the current production state — see §8.

## 6. Hard-won gotchas (do not relearn)

1. **zsh does NOT word-split `$VAR`** — `for f in $FILES` breaks; pipe
   `grep -rl … | while read -r f`.
2. **slowapi `@limiter.limit` + `from __future__ import annotations`** in a
   route file ⇒ FastAPI treats the Pydantic body as a query param (422).
   Route files with limiter must NOT have the future import.
3. **iOS Safari flex min-width**: `<main>` needs `min-w-0` (comment marks it
   load-bearing) + `overflow-x: clip` guard on html/body. Chromium can't repro.
4. **Service worker**: NEVER cache-first for navigations — v2 did and stale
   shells 404'd new chunks ("Application error" white screen). v3+ =
   network-first pages, cache-first only immutable (`/_next/static`, fonts,
   icons, `/bible/*`, `/library/egw/*`). Register with `updateViaCache:"none"`.
5. **Vercel Python runtime path change**: rewrites hand the ASGI app
   `/api/index` as the path. Fix in place: rewrite dest carries `?__path=/$1`;
   `api/index.py` shim restores `scope["path"]`. Keep this.
6. **memory_client has NO SQL defaults** — set fields like `review_status`
   explicitly in queries.
7. **Tailwind alpha needs triplet vars** (`rgb(var() / <alpha-value>)`);
   plain-string hex vars silently ignore `/NN`. **And bare `/NN` only exists
   for multiples of 5** — `/11 /12 /13 /14 /18 /88 /92` emit *no CSS at all*,
   so the element gets no background and the class looks like it was never
   written. This bug has now been introduced twice. If you need an off-scale
   alpha, use the **bracket form**: `bg-[#D3A15D]/[0.13]`,
   `bg-brand-gold/[0.18]`. That compiles (to an 8-digit hex, e.g.
   `#d3a15d21`) and keeps the exact tuned value. Audit with:
   `grep -rnoE '\b(bg|text|border|from|to|via|ring|fill|stroke)-[A-Za-z0-9#\[\]._-]+/[0-9]+' --include='*.tsx' app components | awk -F'/' '{if (($NF+0)%5!=0) print}'`
8. **qlmanage** rasterizes SVG (Chrome/Playwright absent). Non-square SVGs get
   padded to square → design must be vertically centered in a square canvas,
   then `sips -c` crop + `-z` resize. Emoji + Georgia render OK in SVG text.
9. Gutenberg has ONLY GC + Education by EGW (plain text). GC chapter bodies =
   ALL-CAPS `N. TITLE.` lines (TOC is Title Case; `?` in ch-23 title).
10. ABSG site is a SPA on the **open Adventech API**
    (`sabbath-school.adventech.io/api/v2/…`; python UA gets 403 on getbible —
    use a curl UA for such fetches).
11. Sabbath window is **fixed 18:00**, not sunset — user decision; don't
    "improve".
12. Push BOTH git remotes; CI workflow files can't push until the user grants
    `workflow` scope.
13. Verify deploys with a JS-executing browser — curl 200 + a CSS grep once
    missed a total client crash.
14. **Editing `tailwind.config.ts` needs a dev-server RESTART.** New colour
    keys silently don't compile until then — the class is emitted, resolves to
    nothing, and the element inherits its parent's colour. Looks like a styling
    bug, not a build-cache bug.
15. **Never `npm run build` while `npm run dev` is running on the same
    `.next`.** The prod build replaces the dev chunks and the dev server starts
    serving an unstyled page. Stop the preview first.
16. A contrast audit that walks ancestor `background-image` bails on *every*
    element, because `body` has one. Stop the walk at BODY/HTML and treat the
    canvas as a known colour.
17. `sed -E 's|a(x|y)b|…|'` — a `|` delimiter collides with alternation
    ("RE error: parentheses not balanced"). Use `#`. BSD sed also has no `\b`;
    `bg-white/5\b` silently matches nothing. For multi-file literal swaps a
    small Python `str.replace` with a hit-count assertion beats sed.
18. **The built CSS is at `.next/static/chunks/*.css`, not
    `.next/static/css/`.** To check whether a class compiled, read that file,
    strip backslashes (`raw.replace("\\","")`), then search for the plain
    class text — Tailwind escapes `[`, `]`, `/` and `.` in the selector, so a
    naive grep for the class name finds nothing even when the rule is there.
19. **Disabled controls look like contrast failures and aren't.** `.btn-gold`
    with `disabled:opacity-50` renders washed out; WCAG exempts disabled
    elements. Enable the control before judging it.
20. The page has a fade-in entrance animation. A screenshot taken <3s after
    navigation catches it mid-transition and everything looks washed out.
    Wait, then shoot.

## 7. Key file map

```
frontend/styles/globals.css                   theme core (vars/surfaces/keyframes/print)
frontend/tailwind.config.ts                   tokens — RESTART dev server after editing
frontend/components/home/VerseScene.tsx       hero scene (sky gradient, chips)
frontend/components/home/FeatureTiles.tsx     ACCENTS tint map + editorial groups
frontend/proxy.ts                             /admin gate (replaced middleware.ts)
frontend/lib/admin-session.ts                 HMAC session, Web Crypto only
frontend/app/api/admin/session/route.ts       login/logout, sets HttpOnly cookie
frontend/app/admin/login/page.tsx             admin login form
frontend/eslint.config.mjs                    flat config (.eslintrc.json deleted)
frontend/vitest.config.mts                    frontend unit tests
frontend/public/sw.js                         service worker (v5)
frontend/app/layout.tsx + public/manifest.json  theme colors — keep in step w/ canvas
backend/app/dependencies.py                   require_admin: cookie OR X-Admin-Token
backend/app/db/migrations/010_…sql            drops onboarding comprehension_responses
.claude/launch.json                           dev-server preview config
```

## 8. What is NOT done — start here

**Blocking / needs the user:**

1. **`ADMIN_SECRET_TOKEN` is not set on the Vercel frontend project.** The
   project currently has *zero* env vars (`vercel --scope
   team_IhW7v7XpjC4LldSYAYWmPQ43 env ls --project lightpathsda`). Admin is
   therefore locked out in production — fails closed, so nothing is exposed,
   but `/admin` is unusable until a long random value is set on **both** the
   frontend project and the backend. The app's user-facing routes need no env
   vars (the API resolves same-origin through `frontend/vercel.json` rewrites).
2. Real AI keys (Anthropic / OpenAI / Pinecone) + the KJV ingest run.
3. Supabase / Railway production stack. **Note:** production forces
   `LOCAL_MODE` via `os.environ.setdefault("LOCAL_MODE","true")` in
   `api/index.py`, so there is no real database yet and **migration 010 has
   nothing to run against**. The privacy fix that *is* live is that the API no
   longer writes onboarding reflections at all.
4. VAPID push delivery; PostHog / Sentry.
5. `gh auth refresh -s workflow` for CI (workflow files are on disk, excluded
   via `.git/info/exclude`).
6. NKJV / rest-of-EGW / Church Manual / Hymnal licensing.
7. ⚠️ Pastoral review of the app-written 28 Beliefs summaries and the 9
   New-Believer-Path stages.

**Known cosmetic debt:**

8. **Brand art is still the old pastel-dawn sunrise** — `public/icons/icon-192.png`,
   `icon-512.png`, `app/icon.png`, `app/apple-icon.png`, `public/og.png`. They
   clash with the bone/copper palette. Regenerate via the scratchpad
   SVG → `qlmanage` → `sips` pipeline (gotcha 8). This is the top visible
   remaining task.
9. `lib/data/sabbath-quarter.ts` still holds **Q3-2026**; refresh it for the
   current quarter from the Adventech API.

**Unverified (needs a real device):**

10. **Service worker registration could not be confirmed.** `/sw.js` is served
    correctly in production (200, `application/javascript`, v5 content), but
    the Claude in-app browser pane blocks SW registration outright — proof:
    registering a deliberately non-existent script returns the *same* "unknown
    error occurred when fetching the script" instead of the "bad HTTP response
    code (404)" a working environment would give. So offline mode is untested
    since the redesign. Confirm on a real phone: install the PWA, load a Bible
    chapter, go offline, reload. SW bugs have caused white-screen crashes here
    before (gotcha 4), so do not assume.

## 9. User preferences (standing)

- Mobile-first is sacred (98% phone users, low-end Android / 3G Sierra Leone).
- Loves: bold, "never seen before" UI; count badges; glowing accents; the
  lamp / Psalm 119:105 motif; verse carousel (60s + swipe).
- Religious tone: serene, hopeful, reverent — not candy-shop.
- WCAG 2.2 AA is non-negotiable (global CLAUDE.md). Verify at 375/768/1440,
  read the screenshots back, minimum two comparison rounds.
- Deploy target: personal Vercel + public GitHub, **both remotes**.
- Bible reading in-app was a hit; more in-app library content welcome
  (licensing permitting).
- Next likely asks: real AI keys hookup, more EGW texts, push notifications,
  church finder, mobile-money giving (a Flot skill exists).
