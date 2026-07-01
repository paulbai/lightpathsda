# Self-hosted fonts

Per Technical Architecture invariant #8, Lora and Inter are **self-hosted** here
and served from our own origin — never from Google Fonts or any CDN at runtime.

Loaded via `app/fonts.ts` using `next/font/local`:

- `inter-400.woff2`, `inter-500.woff2`, `inter-600.woff2`, `inter-700.woff2` — body / UI
- `lora-500.woff2`, `lora-600.woff2`, `lora-700.woff2` — display / headings

To refresh, download the `latin` `woff2` subsets from the Fontsource CDN and
replace the files in place (filenames must match `app/fonts.ts`).
