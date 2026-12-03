# Implementation Plan: Remote Job Board with Admin Job Approval

**Branch**: `001-remote-job-board` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-remote-job-board/spec.md`

## Summary

A remote job board that aggregates job listings from approved external sources (remote job boards and company careers pages), holds them in an unverified state, and publishes them to a public Next.js static site only after admin review and edit. The admin dashboard is hosted on Cloudflare with email/password authentication. Job fetching and aggregation run on Python; the public API/backend runs on Node.js.

## Technical Context

**Language/Version**: Multi-runtime: Next.js (React 18+) for frontend, Python 3.11+ for job fetching/aggregation, Node.js 18+ for API/backend

**Primary Dependencies**: Next.js, React; Python (BeautifulSoup4, requests, APScheduler); Node.js (Express, bcrypt, JWT)

**Storage**: SQLite (single-file database for jobs, sources, admins, audit logs) — NEEDS CLARIFICATION on whether a managed DB is preferred

**Testing**: Jest (Node.js), pytest (Python), Playwright (frontend E2E)

**Target Platform**: Vercel (frontend static hosting, free tier), Cloudflare (admin dashboard), Python runners/scheduled jobs (fetchers)

**Project Type**: Web application (frontend + backend + background fetchers)

**Performance Goals**: Page load under 2 seconds on public site; admin actions under 5 minutes end-to-end

**Constraints**: Free tier hosting limits (Vercel bandwidth/build minutes, Cloudflare Workers limits); no user authentication for public visitors; email/password admin auth

**Scale/Scope**: Hundreds of job listings; single admin; infrequent fetch runs (daily or on-demand)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Static-First Frontend Deployment | PASS | Frontend is Next.js static site on Vercel free tier; SSR only where strictly needed |
| II. Job Integrity & Verification | PASS | Jobs held in unverified state; published only after explicit admin approval |
| III. Multi-Runtime Architecture | PASS | Next.js (frontend), Python (fetchers), Node.js (API) — each runtime has a distinct responsibility boundary |
| IV. Admin Edit-Before-Publish | PASS | Admin reviews and edits job fields before publishing; admin dashboard on Cloudflare |
| V. Source Attribution & Compliance | PASS | Source attribution preserved on every listing; robots.txt and ToS respected |

**Gate Result (pre-research)**: PASS — all five constitution principles are satisfied by the proposed design. No violations to justify.

**Gate Result (post-design, Phase 1 complete)**: PASS — re-evaluated after generating data-model.md, contracts/, and quickstart.md.

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Static-First Frontend Deployment | PASS | Frontend is Next.js static site on Vercel free tier; SSR only where strictly needed |
| II. Job Integrity & Verification | PASS | Jobs held in unverified state; published only after explicit admin approval (data-model state machine enforces this) |
| III. Multi-Runtime Architecture | PASS | Three distinct directories: frontend/ (Next.js), backend/ (Node.js), fetchers/ (Python) — no runtime mixing within a single boundary |
| IV. Admin Edit-Before-Publish | PASS | Admin API has explicit PUT /admin/jobs/:id before POST /admin/jobs/:id/publish; admin dashboard on Cloudflare |
| V. Source Attribution & Compliance | PASS | Job entity retains source/source_url; scraping_permitted flag on JobSource; robots.txt/ToS respected in fetchers |

**Post-Design Gate Result**: PASS — all five constitution principles remain satisfied. No violations to justify. Complexity tracking not required.

## Project Structure

### Documentation (this feature)

```text
specs/001-remote-job-board/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/                 # Node.js API/backend
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/                # Next.js static site (Vercel)
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

fetchers/                # Python job fetching/aggregation
├── src/
│   ├── scrapers/
│   ├── aggregators/
│   └── schedulers/
└── tests/
```

**Structure Decision**: Web application (Option 2) extended with a `fetchers/` directory for Python-based job fetching/aggregation. This reflects the multi-runtime architecture required by Constitution Principle III: frontend (Next.js), backend API (Node.js), and fetchers (Python) are separate responsibility boundaries.

## Complexity Tracking

> No constitution violations to justify — all principles pass. Complexity tracking not required.
