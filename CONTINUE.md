# LightPath SDA — Session Handoff (CONTINUE.md)

> **Read this first in a new session.** It contains the full project state, the
> in-progress **"Morning Mercies" pastel redesign** (spec + step-by-step), the
> deploy runbook, and every hard-won gotcha. Persistent memory also points here.

---

## 1. What this project is

**LightPath SDA** — AI-powered Seventh-day Adventist knowledge platform for
Sierra Leone / West Africa. **No accounts ever**: identity = client-generated
`device_id` (UUID v4) in localStorage, sent as `X-Device-ID`; every user-data
query filters by it. Only `/admin` is gated (X-Admin-Token). Source-of-truth
docs: `../files/LightPath_SDA_PRD_MVP_v1.md` + `_Technical_Architecture.md`.

## 2. Live URLs & repos

| Thing | Where |
|---|---|
| **Production app** | https://lightpathsda.vercel.app (Vercel project `lightpathsda`, root = `frontend/`) |
| **Production API** | https://lightpath-sda-api.vercel.app (Vercel project `lightpath-sda-api`, root = repo root, Python fn `api/index.py`, LOCAL_MODE) |
| Vercel team (personal) | `paulbais-projects` / team_IhW7v7XpjC4LldSYAYWmPQ43 — **never** use `--scope paulbai` (rejected) or org `open-hubb` |
| **Public repo** | github.com/paulbai/lightpathsda (git remote `public`) |
| Private repo | github.com/paulbai/lightpath-sda (git remote `origin`) — **push BOTH remotes every time** |
| Local run | backend: `cd backend && source venv/bin/activate && LOCAL_MODE=true uvicorn app.main:app --reload --port 8000 --host 0.0.0.0` · frontend: `cd frontend && npm run dev`. Phone on same WiFi: `http://<mac-ip>:3000` (apiBase auto-targets `<hostname>:8000` on http). |
| Deploy | `npx vercel deploy --prod --yes` from repo root (backend) or `frontend/` (frontend). **Never pipe deploy output through `grep -m1`** (SIGPIPE killed a deploy once). |

## 3. Everything already built & live (all verified)

- **Home “hub”**: hero verse scene (24 KJV verses, 60s auto-advance, swipe,
  daily rotation, share-as-image via canvas, TTS listen), Sabbath chip
  (**Fri 18:00 → Sat 18:00 window** — user's explicit rule; countdown ≤26h),
  feature tiles w/ count badges, upcoming-events strip.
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
- **Sabbath School**: current official quarter **Q3-2026 “First and Second
  Corinthians”** (13 week chips, this-week highlight, tap→prefill) from the
  open Adventech API (`sabbath-school.adventech.io/api/v2/en/quarterlies/…`,
  `-er` = Easy Reading). Data: `lib/data/sabbath-quarter.ts` (refresh quarterly).
  6-section cited lesson package; edit/reorder/delete sections; copy/save/print.
- **Sermon Builder**: flexible inputs — topic / scripture / context, any ≥1
  (model_validator). Local extractive composer + production Claude path.
- **New Believer Path**: 9 interactive stages (content in
  `lib/data/onboarding-content.ts`, ⚠️ pastoral review), reflections on-device,
  progress mirrored to backend, printable dawn certificate.
- **Study Plans** (8 tracks), **Prayer** (answered section), **Journal**,
  **Saved** (lessons+sermons, editable), **Calendar** (56 events 2026, filters,
  reminders persisted server-side), **Admin** (calendar CRUD + audit queue;
  needs ADMIN_SECRET_TOKEN in BOTH envs; `/admin/dashboard?token=…`).
- **PWA/marketing**: icons/OG generated from SVG via `qlmanage` + `sips`
  (Playwright/Chrome NOT installed), full OG/Twitter meta, per-route titles
  (11 segment layouts), manifest, SW v3.
- **Backend**: FastAPI, 8 migrations + 009_feedback, LOCAL_MODE (in-memory DB
  `app/db/memory_client.py` + lexical RAG `services/rag/local/`), **56 tests**
  (`cd backend && python -m pytest` — venv needs `httpx`).
- KJV Pinecone ingest script ready (`backend/scripts/ingest/fetch_kjv.py` +
  `ingest_bible.py --dry-run` works keyless).

**Blocked (need user input):** real AI keys (Anthropic/OpenAI/Pinecone) + KJV
ingest run; Supabase/Railway production stack; VAPID push delivery; PostHog/
Sentry; `gh auth refresh -s workflow` for CI (workflow files on disk,
excluded via `.git/info/exclude`); NKJV/EGW-rest/Church-Manual/Hymnal licensing.

## 4. ✅ DONE (2026-08-08): “Morning Mercies” pastel redesign

**Status:** all 10 steps below are implemented and verified; committed as
`b655ed7`. **NOT yet pushed or deployed** — the sandbox blocked
`git push` / `npx vercel deploy`. Next session (or the user) runs:
```bash
cd "/Users/pabai/Documents/SDA AI/lightpath-sda" && git push public main && git push origin main
cd frontend && npx vercel deploy --prod --yes
```
Then verify prod with a JS-executing browser (gotcha 13), not just curl.

### 4.0 What changed vs. the spec below (read this — the spec is now history)

The plan under-specified one thing that turned out to be load-bearing:
**on a cream canvas a mid-tone pastel cannot carry text.** So every accent
became a *two-part* token — a pastel for fills/tints and a deep ink for
text and icons. Three places needed it:

| Pastel (fills only) | Ink (text/icons) | Where |
|---|---|---|
| `brand.gold` #E8A643 — **2.05:1 on cream, never text** | `brand.amber` #8A621D (`--amber`) | all 26 former `text-brand-gold` sites |
| `category.<c>` | `category.<c>-ink` (nested `{DEFAULT, ink}` in tailwind) | labels, dots, filled filter pill |
| tile tint bg | tile tint text | `TINTS` map in FeatureTiles |

Other deltas from the written plan:
- `--muted` retuned **twice** → final `86 110 121` (#566E79). The spec's
  #647C85 was 4.25:1; it must pass on the *darkest* surface it lands on
  (the `bg-brand-navy/5` empty-state panels), not just the open canvas.
- `CATEGORY_META.hex` was still raw Tailwind defaults (#EA580C etc.) —
  active filter chips were 3.56:1. Now the deep inks, with `text-brand-cream`.
- VerseScene: the sky runs **deep pre-dawn lagoon at the zenith**, not
  pastel all the way up — a fully pastel top left the greeting at 3.9:1.
  Text colour therefore flips by band (cream up top, ink from the middle).
  The **dawn haze** div (`top-[6%] bottom-[20%]`, radial 0.72→0.48→0) is
  load-bearing: without it the verse's first line is 3.6:1. Footer
  controls sit on the *ridge*, not the gold band, so they get a scrim and
  go cream — an ink icon there was 1.8:1.
- Certificate became light **morning parchment** (not the app's sunrise) —
  a top-to-bottom sunrise can't carry ink text at every stop.
- `lib/utils/verseImage.ts` (share-as-image canvas) was NOT in the plan
  but paints the same scene — redrawn to match, haze included.
- Progress bar / counter chip in the scene deviate from the plan (gold bar
  on a white/25 track; porcelain counter pill) because the planned values
  were invisible against what's actually behind them.

### 4.0.1 Verification harness (reuse it)

A scripted WCAG-AA audit was run over every route at 375/768/1440: it walks
text nodes, composites ancestor backgrounds, and reports anything under
4.5:1 (3:1 for large text). **Gotcha:** a naive version returns zero
failures because `body` has a `background-image` — the walk must stop at
BODY/HTML and treat the canvas as #FBF6EE. Elements over a *real* gradient
(the scene, the certificate) can't be composited and are counted
separately; those were checked by replaying the gradient stack into a
`<canvas>` and sampling pixels. Final state: **0 failures on every route.**

<details>
<summary>Original plan (superseded — kept for context)</summary>

## 4. ~~IN PROGRESS~~: “Morning Mercies” pastel redesign

**User request:** app still “too basic”; apply pastel colors app-wide from
their palette — Nectarine `#D7897F`, Pêche `#F9B95C`, Menthe `#96C7B3`,
Lagune `#6398A9` — freedom granted to adapt for a religious app. Wants “best
design ever”.

**Concept:** third act of the brand story. Cream-glass → **Lamplit Night**
(current, dark) → **Morning Mercies**: the lamp carried through the night
arrives at dawn (Lam 3:22-23 “new every morning”). Warm shell-white canvas
washed with pastel morning light; **porcelain** cards with colour-tinted
shadows; deep-lagoon ink text; the gold lamp stays the ONE glowing accent;
each feature gets its own pastel identity (like the user's stacked palette
cards). Hero scene becomes full sunrise (same mountains + gold lamplit trail).

### 4.1 Token spec (final values)

CSS vars in `globals.css` become **RGB TRIPLETS** (e.g. `--ink: 44 74 86;`)
because tailwind now maps `brand.* = rgb(var(--x) / <alpha-value>)` — this
makes every `bg-brand-navy/10`-style alpha work correctly (was silently broken
with hex vars).

| Var | Value (RGB triplet) | Hex | Role |
|---|---|---|---|
| `--ink` | `44 74 86` | #2C4A56 | headings/primary text (deep lagoon ink), solid pills |
| `--body` | `76 102 114` | #4C6672 | body text |
| `--muted` | `100 124 133` | #647C85 | secondary text (keep ≥4.5:1 on canvas) |
| `--gold` | `232 166 67` | #E8A643 | the lamp (amber) |
| `--deep` | `251 246 238` | #FBF6EE | text on ink/gold pills (user bubble = ink pill + cream text) |
| canvas | — | #FBF6EE base | body bg + pastel radial washes (peach top-right ~25%, mint bottom-left ~22%, rose mid ~12%, faint lagoon top) |

- Porcelain surfaces: `.glass` bg `rgba(255,253,248,0.82)` (blur opt-in
  `rgba(255,253,248,0.65)`), border `#EDE4D3`-ish (`rgba(180,150,110,0.25)`),
  `.glass-strong` more opaque.
- `.btn-gold`: `linear-gradient(180deg,#F6C46B,#E59B33)`, color `#43300F`,
  lamp glow shadow.
- `.btn-soft`: porcelain raised (`#FFFDF8→#F4ECDD`), border warm, ink text.
- `.field-surface`: `rgba(255,253,248,0.85)`, border `rgba(120,100,70,0.25)`,
  ink text, gold focus ring (keep same class name).
- Fireflies (`body::before/after`) → soft gold **light motes**: smaller
  shadow `0 0 8px 2px rgba(232,166,67,0.35)`, keep keyframes.
- Print vars: update to same ink family (already light-mode).
- `@supports` block: adjust to porcelain translucent values.
- tailwind.config **already updated in working tree** (see 4.3): brand →
  rgb-triplet consumers, `pastel.{rose,peach,mint,lagoon}`, softened category
  colors, tinted shadows (lagoon+rose), lamp shadow.

### 4.2 Component-level work list (exact)

1. **`styles/globals.css` — rewrite theme sections** per 4.1 (vars→triplets is
   MANDATORY or every brand color breaks, since tailwind already expects
   triplets). Keep: overflow-x clip guard, no-scrollbar, keyframes, print
   skeleton (update its var values: same ink family + `--deep: 248 244 237`).
2. **Sed pass** (dark-alpha → ink-tint) across `frontend/{app,components,lib}`
   `*.tsx` — use `grep -rl | while read` loop (zsh doesn't word-split!):
   - `bg-white/5` → `bg-brand-navy/5`
   - `bg-white/10` → `bg-brand-navy/10`
   - `hover:bg-white/10` → `hover:bg-brand-navy/5`  (run hover FIRST)
   - `divide-white/10` → `divide-brand-navy/10`
   - `border-white/10` → `border-brand-navy/10`
   - `ring-white/20` → `ring-white/80` (Avatar)
   - `text-[#eccd7c]` → `text-[#8A621D]` (deep amber, ≥4.5:1 on cream)
   - `text-[#f2ddab]` → handled inside VerseScene edit (leave sed out)
   - Leave `bg-black/25` chips (scene contrast pockets) alone.
   - VerseScene’s `border-white/10` will get caught — fine, restyle in step 3.
3. **`components/home/VerseScene.tsx` — sunrise rewrite**: inline sky gradient
   → e.g. `#6398A9 0%, #96C7B3 38%, #F9CFA0 62%, #F6C46B 82%, #F0B95C 100%`
   (tune on sight); stars → few + faint (`opacity *0.4`); sun glow brighter,
   center ~45% height; clouds `bg-white/40`; mountains → pastel silhouettes
   (`#6398A9` opac .45, `#54808F` .7, `#3D6170` solid) keep gold dotted trail +
   lantern; fireflies → motes (`bg-[#f6d9a0]`, softer shadow); greeting/verse
   text → ink `#243F4B` with soft WHITE glow (`textShadow: 0 2px 16px
   rgba(255,255,255,.55)`); reference chip keep dark glass (`bg-black/25`,
   text `#FFE1A6`); sabbath chip → `bg-black/20 text-[#FFE9B0]`; footer
   buttons `text-[#2C4A56]/60 hover:bg-black/10`; counter chip keep dark;
   progress track `bg-brand-navy/10`, bar gold; card border `border-white/60`.
4. **`components/home/FeatureTiles.tsx` — pastel identity per tile**: add
   `tint` to each tile and a literal class map (JIT-safe):
   - rose `bg-[#D7897F]/20 text-[#B05F55]`, peach `bg-[#F9B95C]/25
     text-[#A9701E]`, mint `bg-[#96C7B3]/25 text-[#3F7D64]`, lagoon
     `bg-[#6398A9]/20 text-[#3E6B7A]`, gold `bg-brand-gold/20 text-[#8A621D]`.
   - Assignment: Bible=peach, Ask=lagoon, Sabbath School=mint, Sermon=rose,
     Path=gold, Plans=mint, Library=lagoon, Prayer=rose, Calendar=peach,
     Journal=mint. Badge stays `bg-brand-gold` w/ `text-[#43300F]`.
5. **`components/welcome/WelcomeScreen.tsx`**: backdrop gradient → sunrise
   (same stops as scene, vertical); card is porcelain automatically.
6. **`app/(main)/onboarding/certificate/page.tsx`**: flip to sunrise gradient +
   ink text (`#243F4B` on light) — signature lines `border-[#2C4A56]/30`,
   accent refs `#8A621D`; keep print behavior.
7. **`app/layout.tsx`** `themeColor: "#FBF6EE"`; **`public/manifest.json`**
   `background_color`/`theme_color: "#FBF6EE"`.
8. **Regenerate brand assets** (same qlmanage/sips pipeline — see §5 gotchas):
   sunrise versions of `icon.svg` + `og.svg` (lamp on pastel dawn; OG text ink
   `#2C4A56`, chips adapted); outputs: `public/icons/icon-{192,512}.png`,
   `app/icon.png`, `app/apple-icon.png`, `public/og.png`. For OG remember the
   **center-in-2400-square + sips crop** trick.
9. **SW cache bump** in `public/sw.js`: `lightpath-v3` → `lightpath-v4`
   (assets changed) — navigations already network-first so no breakage.
10. Check leftovers: `grep -rn "eccd7c\|text-white\|bg-white/" app components`
    — VerseScene/certificate intentionally keep a few; everything else should
    be tokenized. Also verify `text-brand-cream/70` spots read well (ink pills).

### 4.3 ~~Working-tree state~~ (resolved — all steps landed in `b655ed7`)

### 4.4 Verify → ship runbook (after steps 1-9)

```bash
cd frontend && npx tsc --noEmit && npm run build       # must be clean, ≤ budgets
cd ../backend && python -m pytest -q                    # 56 tests (needs venv+httpx)
```
Visual pass (Browser pane): `preview_start {name:"frontend"}` (port 3010,
launch.json at `SDA AI/.claude/launch.json`), `resize_window` mobile, seed
localStorage (`lp_device_id`=valid UUIDv4, `lp_display_name`, `lp_disclaimer_shown`),
screenshot: home, chat (needs local backend on 8000), bible/psalms/23, calendar,
library, sabbath-school. Check contrast + no horizontal scroll
(`scrollWidth===innerWidth`). Then:
```bash
git add -A && git commit && git push public main && git push origin main
cd frontend && npx vercel deploy --prod --yes           # frontend only (no backend change)
```
Verify prod: curl / (200), og meta, one chat POST via
https://lightpathsda.vercel.app/api/v1/chat. Update memory design-decision file.

</details>

## 5. Hard-won gotchas (do not relearn)

1. **zsh does NOT word-split `$VAR`** — `for f in $FILES` breaks; pipe
   `grep -rl … | while read -r f`.
2. **slowapi `@limiter.limit` + `from __future__ import annotations`** in a
   route file ⇒ FastAPI treats the Pydantic body as a query param (422).
   Route files with limiter must NOT have the future import.
3. **iOS Safari flex min-width**: `<main>` needs `min-w-0` (comment marks it
   load-bearing) + `overflow-x: clip` guard on html/body. Chromium can't repro.
4. **Service worker**: NEVER cache-first for navigations — v2 did and stale
   shells 404'd new chunks (“Application error” white screen). v3 =
   network-first pages, cache-first only immutable (`/_next/static`, fonts,
   icons, `/bible/*`, `/library/egw/*`). Register with `updateViaCache:"none"`.
5. **Vercel Python runtime path change**: rewrites now hand the ASGI app
   `/api/index` as the path. Fix in place: rewrite dest carries
   `?__path=/$1`; `api/index.py` shim restores `scope["path"]`. Keep this.
6. **memory_client has NO SQL defaults** — set fields like `review_status`
   explicitly in queries.
7. **Tailwind alpha needs triplet vars** (`rgb(var()/…)`); plain-string var
   colors silently ignore `/NN`. Also only scale values (5,10,15,20…) valid
   without brackets — `/8`, `/18` don't exist.
8. **qlmanage** rasterizes SVG (Chrome/Playwright absent). Non-square SVGs get
   padded to square → design must be vertically centered in a square canvas,
   then `sips -c` crop + `-z` resize. Emoji + Georgia render OK in SVG text.
9. Gutenberg has ONLY GC + Education by EGW (plain text). GC chapter bodies =
   ALL-CAPS `N. TITLE.` lines (TOC is Title Case; `?` in ch-23 title).
10. ABSG site is a SPA on the **open Adventech API**
    (`sabbath-school.adventech.io/api/v2/…`; python UA gets 403 on getbible —
    use curl UA for such fetches).
11. Sabbath window is **fixed 18:00**, not sunset — user decision; don't
    “improve”.
12. Push BOTH git remotes; CI workflow files can't push until user grants
    `workflow` scope.
13. Verify deploys with a JS-executing browser — curl 200 + CSS grep once
    missed a total client crash.
14. **Editing `tailwind.config.ts` needs a dev-server RESTART.** New colour
    keys silently don't compile until then — the class is emitted, resolves
    to nothing, and the element inherits its parent's colour. It looks like
    a styling bug, not a build-cache bug. (`text-brand-amber` rendering as
    body slate cost a diagnostic detour.)
15. **Never `npm run build` while `npm run dev` is running on the same
    `.next`.** The prod build replaces the dev chunks and the running dev
    server starts serving an unstyled page. Stop the preview first.
16. A contrast audit that walks ancestor `background-image` bails on
    *every* element, because `body` has one. Stop the walk at BODY/HTML.
17. `sed -E 's|a(x|y)b|...|'` — a `|` delimiter collides with alternation
    ("RE error: parentheses not balanced"). Use `#` as the delimiter. BSD
    sed also has no `\b`; `bg-white/5\b` silently matches nothing.

## 6. Key file map (redesign-relevant)

```
frontend/styles/globals.css            theme core (vars/surfaces/keyframes/print)
frontend/tailwind.config.ts            tokens (ALREADY pastel-ready, uncommitted)
frontend/components/home/VerseScene.tsx    hero scene (sunrise rewrite here)
frontend/components/home/FeatureTiles.tsx  pastel tile tints
frontend/components/welcome/WelcomeScreen.tsx  backdrop gradient
frontend/app/(main)/onboarding/certificate/page.tsx  gradient+ink flip
frontend/public/sw.js                  bump cache v4
frontend/app/layout.tsx + public/manifest.json  theme colors
scratchpad brand SVGs pipeline         re-create icon.svg/og.svg → qlmanage → sips
```

## 7. User preferences (standing)

- Mobile-first is sacred (98% phone users, low-end Android/3G Sierra Leone).
- Loves: bold, “never seen before” UI; count badges; glowing accents; the
  lamp/Psalm 119:105 motif; verse carousel (60s + swipe).
- Wants pastels now (palette above, freedom granted). Religious tone: serene,
  hopeful, reverent — not candy-shop.
- Deploy target: personal Vercel + public GitHub. Bible reading in-app was a
  hit; more in-app library content welcome (licensing permitting).
- Next likely asks: real AI keys hookup, more EGW texts, push notifications,
  church finder, mobile-money giving (Flot skill exists).
```
