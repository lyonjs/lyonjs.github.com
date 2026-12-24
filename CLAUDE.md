# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LyonJS community website built with Next.js 16 (App Router), React 19, TypeScript, and CSS Modules. Content is primarily in French. Deployed on Vercel (production and PR previews).

## Commands

```bash
pnpm dev          # Dev server with Turbopack (port 3000)
pnpm build        # Production build (outputs to dist/)
pnpm lint         # Lint with oxlint
pnpm fmt          # Format with oxfmt
pnpm fmt:check    # Check formatting without modifying
pnpm e2e          # Run Playwright e2e tests (chromium only)
```

Pre-commit hook runs `oxfmt --write .` automatically via Husky.

### Next.js DevTools MCP

`.mcp.json` registers [`next-devtools-mcp`](https://github.com/vercel/next-devtools-mcp). With `pnpm dev` running, its `nextjs_index` / `nextjs_call` tools expose the dev server's routes, compilation issues, runtime errors and page metadata. Use it to check errors after a change instead of guessing from the code.

## Architecture

### Data Flow

Event data comes from the **Meetup.com GraphQL API** (`modules/meetup/api.ts`, group ID `18305583`). GraphQL queries live in `modules/meetup/queries/`. Event data is then enhanced with `data/data-override.ts`, which maps Meetup event URLs to additional metadata: sponsors, talk details, speaker info, and video links.

The Meetup API answers 403 to CI and Vercel builds since late November 2026. When a request fails, past events fall back to `data/meetup-snapshot.json` (refresh it with `pnpm meetup:snapshot` from a machine where the API answers) and upcoming events fall back to none. The build fails if the API is down and the snapshot is empty, so production never ships without past events.

### Key Directories

- **`app/`** - Next.js App Router pages and layouts. Uses async server components by default; client components marked with `'use client'`.
- **`modules/`** - Feature-specific component bundles (atoms, header, footer, event, meetup, sponsors, etc.). `modules/event/types.ts` defines core types (Event, Speaker, Talk, Sponsor).
- **`data/`** - Static TypeScript data files: sponsors, organizers, schedule, partners, budget, and the `data-override.ts` event enrichment map.
- **`e2e/`** - Playwright end-to-end tests.

### Adding Event Data

To add talk details, video links, or sponsors for a past event, add an entry in `data/data-override.ts` keyed by the Meetup event URL. Import sponsors from `data/sponsors.ts`.

### Security headers

`next.config.ts` (`headers()`) sets the Content Security Policy and security headers for every route. The CSP whitelists specific external origins (Meetup, YouTube, etc.); update it when adding a new external resource.

### Deployment

Vercel deploys production (on push to `master`) and PR previews through its GitHub integration. CI (`.github/workflows/integration.yml`) still builds the Docker image on every PR and pushes it to GHCR (`ghcr.io/lyonjs/lyonjs.github.com`) on push to `master`.

## Code Style

- Formatter (oxfmt): single quotes, 120 char width, trailing commas
- Linter: oxlint with React, TypeScript, and unicorn plugins
- Dates use `temporal-polyfill` (`Temporal` API) with `Intl.DateTimeFormat('fr-FR')` for French formatting (see `modules/event/dateUtils.ts`)
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `fix:`, `feat:`, `chore:`)
