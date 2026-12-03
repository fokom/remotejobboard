# Research: Remote Job Board with Admin Job Approval

## Unknowns Resolved

### Storage Choice

**Decision**: SQLite for all persistence (jobs, job sources, admins, audit logs)

**Rationale**: The feature scope is small (hundreds of job listings, single admin), so a lightweight file-based database is sufficient. SQLite requires no managed database service, keeping infrastructure costs at zero on free tiers. It can be upgraded to PostgreSQL later if scale demands it.

**Alternatives considered**:
- PostgreSQL (managed): Overkill for v1 scale; adds cost and operational complexity
- JSON files: No concurrent access control, harder to query and maintain data integrity
- MongoDB: Schema flexibility not needed; adds operational overhead

### External Source Scraping

**Decision**: Use Python with `requests` + `BeautifulSoup4` for fetching; respect `robots.txt` and terms of service; only scrape sources that permit aggregation

**Rationale**: Constitution Principle V requires source compliance. Python's scraping ecosystem is mature and well-suited for this role. Running fetchers on a scheduler (APScheduler or cron) allows controlled, rate-limited fetching.

**Alternatives considered**:
- Puppeteer/Playwright (Node.js): Heavier dependency; Python is simpler for scraping-only workloads
- Third-party scraping APIs: Adds cost; contradicts free-tier hosting goal

### Admin Authentication

**Decision**: Email/password authentication with bcrypt hashing and JWT sessions

**Rationale**: User answered Q3:A — email/password is simple, self-contained, and requires no external identity provider. Constitution Principle IV requires admin access to the Cloudflare dashboard; email/password works well with Cloudflare Pages or Workers.

**Alternatives considered**:
- OAuth (GitHub/Google): Adds external dependency; more complex setup
- Magic links: Email-delivery dependent; less suitable for frequent admin access

### Duplicate Job Handling

**Decision**: Merge duplicates into a single listing (Q1:A)

**Rationale**: User answered Q1:A — merging keeps the board clean. Deduplication can be based on application URL or a combination of company + title.

**Alternatives considered**:
- Allow separate listings: Simpler but creates noise on the board
- Deduplicate by URL showing earliest source: Balanced but adds complexity

### Job Expiration

**Decision**: Jobs remain published indefinitely until manually removed (Q2:B)

**Rationale**: User answered Q2:B — no auto-expiry logic needed for v1, keeping the system simpler.

**Alternatives considered**:
- Auto-expire after 30/60 days: Requires scheduler and expiry logic; not needed for v1

## Technology Best Practices

### Next.js Static Site (Vercel Free Tier)

- Use `next export` or static generation (`getStaticProps`/`generateStaticParams`) for the public job board
- Fetch job data at build time from the Node.js API or directly from the database
- Deploy preview branches on Vercel for testing
- Use Image Optimization only within free tier limits

### Node.js API/Backend

- REST API with Express for job CRUD, admin auth, and fetch triggers
- JWT-based session management for admin authentication
- SQLite via `better-sqlite3` for synchronous, simple database access

### Python Fetchers

- `requests` for HTTP fetching with proper `User-Agent` headers
- `BeautifulSoup4` for HTML parsing
- `APScheduler` or cron for scheduled fetch runs
- Rate limiting and retry logic with exponential backoff
- Respect `robots.txt` via `urllib.robotparser`

### Cloudflare Admin Dashboard

- Cloudflare Pages or Workers for hosting the admin UI
- Integrate with the Node.js API for job management
- Email/password auth via the Node.js API

## Integration Patterns

### Frontend → Backend

- The Next.js frontend fetches published jobs from the Node.js API at build time (static generation) or client-side
- API endpoints: `GET /jobs`, `GET /jobs/:id` for public access

### Admin Dashboard → Backend

- Admin dashboard (Cloudflare) calls Node.js API for: fetch triggers, job review, edit, publish, source management
- API endpoints: `POST /admin/fetch`, `GET /admin/jobs/unverified`, `POST /admin/jobs/:id/publish`, etc.

### Backend → External Sources

- Python fetchers call external job board URLs directly
- Results are stored in the shared SQLite database
- Node.js API reads from the same database to serve jobs

### Database Sharing

- SQLite file shared between Node.js API and Python fetchers
- Both runtimes read/write to the same file; file locking handles concurrent access
