# Portfolio: notes for Claude

Geoffroy's portfolio site. Static (no build step), served as is by GitHub Pages.
Bilingual FR/EN; French is the reference language, English is the default for visitors whose browser isn't French.

## Files

| File | What |
|---|---|
| `data/site.json` | **All content**: identity, links, CV files, reels, featured projects, other projects, tools, UI strings. Edit this, not the JS. |
| `js/site.js` | Renders the page from the data. Language: `?lang=fr|en`, then the saved choice, then the browser language. |
| `css/site.css` | Styles (warm dark theme matching the resume's peach/terracotta; League Spartan + Jost). |
| `index.html` | Static shell + meta tags + `<noscript>` fallback (keep its email/links in sync with the data). |
| `cv/` | Resume PDFs, exported from `../CV-Builder` (`node app/cli.js export`). |
| `media/` | Local images and short clips. |
| `tools/serve.mjs` | Local preview only: `node tools/serve.mjs` → http://localhost:4400 |

## Data rules

- Texts are `{ "fr": "…", "en": "…" }`, or a plain string when identical. Inline markup: `**bold**`, `*italic*`, `[text](url)`.
- Write plain spaces and `'`: the renderer applies French typography (no-break space before `: ; ! ?`, `’`).
- Hide anything with `"hidden": true` or `"hideIn": ["en"]`. The `tools` section (built with AI agents) is hidden by default.
- Featured `media`: `{ "type": "video", "src" }`, `{ "type": "image", "src" }` or `{ "type": "placeholder", "text" }`.
- Reels: the first visible one is the hero reel; `thumbAt` (seconds) picks its preview frame.

## Content rules (from Geoffroy)

- Odd Ones: don't name the game (may be confidential), no footage. Bullets = work he coded by hand (before 2026-10-24); agent-built work stays in its one separate bullet.
- Keep facts consistent with the resume in `../CV-Builder/data/base.json` (roles, team sizes, dates, email `bordenave.geoffroy@gmail.com`).

## Media

All media is local: `media/clips` (10–14 s muted loops, H.264, ~0.2–3 MB), `media/posters` (first frames), `media/reels` (full demoreels, ~15–18 MB).
The original Canva downloads are in `../Portfolio-sources/canva` (outside the repo); cut new clips from them with ffmpeg (`-an -crf 27 -movflags +faststart`). Keep files well under GitHub's 100 MB limit.

## Check after a change

Preview locally, look at desktop and mobile widths in both languages, and check the console for errors.
