# Remote Job Board Constitution

<!-- Sync Impact Report
Version change: (none) → 1.0.0
List of modified principles: Initial constitution — all principles newly defined
Added sections: Core Principles (5 principles), Technology Stack & Hosting, Admin Workflow & Job Approval, Governance
Removed sections: none
Follow-up TODOs: none
-->

## Core Principles

### I. Static-First Frontend Deployment
The public job board frontend MUST be a Next.js static site hosted on Vercel's free tier. Client-side rendering is preferred; server-side rendering is only used where strictly necessary for SEO or dynamic data. This ensures zero hosting cost, fast edge delivery, and simplicity of deployment.

### II. Job Integrity & Verification
No job listing MUST be published to the public site without explicit admin verification. Jobs are fetched from approved external sources (remote job boards that permit aggregation, plus manually curated company careers pages) and held in an unverified state until an admin reviews and approves them.

### III. Multi-Runtime Architecture
Each part of the system MUST use the runtime best suited to its role: Next.js for the static frontend, Python for job fetching and aggregation, and Node.js for the API/backend. Runtimes are not mixed within a single responsibility boundary without justification.

### IV. Admin Edit-Before-Publish
An admin MUST be able to review any fetched job and edit its fields (title, description, company, URL, location, tags) before publishing. The admin interface is hosted on Cloudflare. Editing is a required step in the approval flow, not an optional afterthought.

### V. Source Attribution & Compliance
Jobs MUST only be aggregated from sites that explicitly permit scraping or job aggregation, or from company careers pages added manually. Attribution to the original source MUST be preserved on every listing. robots.txt and terms of service MUST be respected.

## Technology Stack & Hosting

The stack is divided by responsibility and hosting platform:

- **Frontend**: Next.js static site, hosted on Vercel (free tier).
- **Job fetching/aggregation**: Python-based scrapers and aggregators.
- **API/Backend**: Node.js.
- **Admin dashboard**: Hosted on Cloudflare.
- **Job sources**: Popular remote job boards that allow aggregation (e.g., We Work Remotely where permitted), plus manually added company careers pages.

## Admin Workflow & Job Approval

1. Jobs are fetched from approved sources into an unverified holding state.
2. An admin reviews each job in the Cloudflare-hosted admin dashboard.
3. The admin MAY edit any job field before publishing.
4. A job is visible to the public only after admin approval and publish action.
5. All approvals and edits are logged for audit purposes.

## Governance

This constitution supersedes all other project practices and documentation. Amendments MUST be documented, proposed, and approved before taking effect. All PRs and code changes MUST verify compliance with the Core Principles. Complexity additions MUST be justified against the simplicity goal of the static-first frontend.

**Version**: 1.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
