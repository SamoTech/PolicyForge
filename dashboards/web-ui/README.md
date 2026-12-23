# PolicyForge Dashboard

Search 207 Windows security policies, registry paths, PowerShell commands, and Intune OMA-URIs.

## Stack

- **Next.js 15** (App Router, static export)
- **React 19** — interactive client-side dashboard & baseline builder
- **Fuse.js** — client-side fuzzy search, no backend needed
- **Local-first loader** — parses `policies/**/*.md` at build time (zero rate-limit failures), with GitHub API fallback
- **Vercel** — one-click deploy, static site + Analytics

## Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/SamoTech/PolicyForge&root=dashboards/web-ui)

Or push to GitHub — Vercel auto-deploys on every commit.

## Environment Variables (optional)

| Variable | Purpose |
|---|---|
| `GITHUB_TOKEN` | Increases GitHub API rate limit from 60 → 5000 req/hr (only used for fallback) |

## Features

- Full-text fuzzy search across ID, name, category, registry keys, OMA-URIs, and MITRE IDs
- Filter by risk level (`Critical` / `High` / `Medium` / `Low`), category, Intune OMA-URI, and MITRE ATT&CK coverage
- Sort by risk level, policy ID, or name; switch between Grid and List views
- **Baseline Basket & Exporter** — select multiple policies and download ready-to-run `.ps1`, `.reg`, or Intune `.csv` bundles
- Native accessible `<dialog>` modal with tabs for **PowerShell**, **Verify** (when present), **Registry**, **Intune OMA-URI**, and **GPO Path**
- One-click copy for snippets, policy IDs, and shareable deep links (`?policy=DEF-001`)
- System-aware light / dark mode toggle (with FOUC prevention)
- Keyboard shortcut: `/` to focus search, `Esc` to close modal

