# DXEX Website (`dxex-site`)

Static website for **DXEX (DirectX Extended)** built with **React**, **shadcn/ui**, **Tailwind CSS v4**, and **TanStack Start** (build-time static prerendering / SSG).

Official public repository & single source of truth: <https://github.com/dxex12/dxex>

## Quick Start

```powershell
npm install
npm run dev
```

## Build Static Site (SSG)

```powershell
npm run build
```

All routes (`/`, `/download`, `/news`, `/news/<slug>`, `/games`) are prerendered into static HTML under `dist/client/`.

If deploying to a subpath (for example GitHub Pages), pass `VITE_BASE_PATH`:

```powershell
$env:VITE_BASE_PATH="/dxex/"; npm run build
```

## Updating Content

### Adding a News Post

Create a new Markdown file in `content/news/` (for example `content/news/2026-12-30-dxex-0-19-0.md`):

```markdown
---
title: "DXEX v0.19.0 Released"
date: "2026-12-30"
version: "0.19.0"
summary: "Short summary displayed on the Home and News cards."
tags:
  - Release
  - D3D11
author: "Rohit Kumar"
---

Markdown body with full GitHub Flavored Markdown support (headings, lists, tables, code blocks).
```

Run `npm run build` — the post automatically appears on `/news`, Home (if in the top 3), and gets its own prerendered `/news/<slug>/index.html`.

### Updating Tested Games (`content/games.md`)

Edit the Markdown table in `content/games.md`:

```markdown
| Game | Steam AppID | Image | API | Arch | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| *Game Name* | 123456 | | D3D11 | 64-bit | Optional note |
```

- Leave `Image` empty when `Steam AppID` is filled to automatically load Steam's `header.jpg` image (`shared.fastly.steamstatic.com`, with fallback to `shared.akamai.steamstatic.com`).
- Or paste a direct Steam CDN image URL (or Markdown image syntax `![alt](https://...)`) in the `Image` column.
- The `/games` page provides instant search, API filtering, sorting, and **50 games per page** pagination.

### Links & Release Version

Update `src/config/site.ts` to change `latestVersion`, `latestReleaseDate`, or community/support links (`Ko-fi`, `Patreon`, `Discord`, `Linktree`, `GitHub`).

## Verification

```powershell
npm run typecheck
npm test
npm run build
```
