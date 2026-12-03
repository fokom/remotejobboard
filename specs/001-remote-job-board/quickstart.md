# Quickstart: Remote Job Board Validation Guide

This guide provides runnable validation scenarios that prove the feature works end-to-end. It references the [data model](data-model.md) and [API contracts](./contracts/) without duplicating implementation code.

## Prerequisites

- Node.js 18+ installed
- Python 3.11+ installed
- A SQLite database file (created automatically on first run)

## Setup

1. **Clone the repository** and navigate to the project root.
2. **Install backend dependencies**:
   ```bash
   cd backend && npm install
   ```
3. **Install fetcher dependencies**:
   ```bash
   cd ../fetchers && pip install -r requirements.txt
   ```
4. **Install frontend dependencies**:
   ```bash
   cd ../frontend && npm install
   ```
5. **Create an admin account**:
   ```bash
   cd backend && npm run create-admin -- email=admin@example.com password=securepassword
   ```
6. **Add a job source**:
   ```bash
   curl -X POST http://localhost:3001/admin/sources \
     -H "Authorization: Bearer <admin-jwt>" \
     -H "Content-Type: application/json" \
     -d '{"name":"We Work Remotely","url":"https://weworkremotely.com","source_type":"job_board","scraping_permitted":true}'
   ```

## Validation Scenarios

### Scenario 1: Fetch jobs from an approved source

**Goal**: Verify that jobs are fetched into an unverified state (FR-003, FR-006).

1. Start the backend: `cd backend && npm run dev`
2. Trigger a fetch: `POST /admin/fetch` with admin auth
3. List unverified jobs: `GET /admin/jobs/unverified`
4. **Expected**: Jobs appear with `verification_status = "unverified"` and no `publish_date`

### Scenario 2: Review and edit a job before publishing

**Goal**: Verify admin edit-before-publish (FR-004, FR-005, Constitution Principle IV).

1. Get an unverified job: `GET /admin/jobs/:id`
2. Edit fields: `PUT /admin/jobs/:id` with updated title/description
3. Verify the edit persisted: `GET /admin/jobs/:id` returns updated fields
4. **Expected**: Job remains `verification_status = "unverified"` until published

### Scenario 3: Publish a job to the public board

**Goal**: Verify that only verified jobs appear publicly (FR-005, SC-003).

1. Publish: `POST /admin/jobs/:id/publish`
2. Verify status: Job now has `verification_status = "verified"` and `publish_date` set
3. Fetch public jobs: `GET /jobs`
4. **Expected**: The published job appears in the public list

### Scenario 4: Browse and search jobs on the public site

**Goal**: Verify public job discovery (FR-001, FR-002, SC-001, SC-002).

1. Open the frontend: `http://localhost:3000` (Vercel dev or production)
2. **Expected**: Approved jobs are listed with title, company, location, source
3. Search by keyword: Verify filtered results appear
4. Click a job: Verify full details page loads with source attribution

### Scenario 5: Source attribution preserved

**Goal**: Verify Constitution Principle V.

1. View any public job: `GET /jobs/:id`
2. **Expected**: `source` and `source_url` fields are present and non-empty

### Scenario 6: Add a company careers page source

**Goal**: Verify FR-007.

1. Add source: `POST /admin/sources` with `source_type = "careers_page"`
2. **Expected**: Source appears in `GET /admin/sources` list

### Scenario 7: Audit log records admin actions

**Goal**: Verify FR-010.

1. Perform an admin action (publish, edit, reject)
2. Query audit log: `GET /admin/audit`
3. **Expected**: An entry exists with the admin ID, action type, target, and timestamp

## Expected Outcomes

| Scenario | Success Criterion |
|----------|-------------------|
| 1 | Unverified jobs appear after fetch, none are published |
| 2 | Job fields can be edited while still unverified |
| 3 | Published job appears on `/jobs` public endpoint |
| 4 | Public site displays jobs with search and filters |
| 5 | Every public job has `source` and `source_url` |
| 6 | Careers page source can be added and listed |
| 7 | Every admin action creates an audit log entry |

## References

- [Data Model](data-model.md): Entity definitions, validation rules, state transitions
- [Public API Contract](./contracts/public-api.md): Public job endpoints
- [Admin API Contract](./contracts/admin-api.md): Admin job and source management endpoints
