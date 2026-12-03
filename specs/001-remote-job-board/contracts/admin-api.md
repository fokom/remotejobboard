# Admin API Contract

The Cloudflare admin dashboard consumes this contract. All endpoints require admin authentication (email/password + JWT).

## Authentication

### POST /admin/login

Authenticate an admin and return a JWT.

**Request**:
```json
{
  "email": "admin@example.com",
  "password": "securepassword"
}
```

**Response** (200 OK):
```json
{
  "token": "jwt-string",
  "admin": {
    "id": 1,
    "email": "admin@example.com"
  }
}
```

**Response** (401): Invalid credentials.

### Middleware

All subsequent admin endpoints require `Authorization: Bearer <jwt>` header.

## Endpoints

### POST /admin/fetch

Trigger a fetch from all enabled job sources.

**Response** (200 OK):
```json
{
  "fetched": 15,
  "new_jobs": 8,
  "duplicates": 7,
  "sources": [
    { "name": "We Work Remotely", "jobs_found": 10, "errors": null }
  ]
}
```

### GET /admin/jobs/unverified

List all unverified jobs awaiting review.

**Response** (200 OK):
```json
{
  "jobs": [
    {
      "id": 42,
      "title": "Product Designer",
      "company": "Design Co",
      "location": "Remote",
      "source": "We Work Remotely",
      "source_url": "...",
      "created_at": "2026-12-01T09:00:00Z"
    }
  ]
}
```

### GET /admin/jobs/:id

Get a single job by ID (any status) for review/edit.

**Response** (200 OK):
```json
{
  "id": 42,
  "title": "Product Designer",
  "company": "Design Co",
  "location": "Remote",
  "description": "...",
  "application_url": "...",
  "source": "We Work Remotely",
  "source_url": "...",
  "verification_status": "unverified",
  "publish_date": null
}
```

### PUT /admin/jobs/:id

Edit a job's fields before publishing.

**Request** (partial update allowed):
```json
{
  "title": "Senior Product Designer",
  "description": "...",
  "application_url": "..."
}
```

**Response** (200 OK): Updated job object.

### POST /admin/jobs/:id/publish

Publish an unverified job to the public board.

**Response** (200 OK):
```json
{
  "id": 42,
  "verification_status": "verified",
  "publish_date": "2026-12-01T14:30:00Z"
}
```

### POST /admin/jobs/:id/reject

Reject an unverified job.

**Response** (200 OK):
```json
{
  "id": 42,
  "verification_status": "rejected"
}
```

### GET /admin/sources

List all job sources.

**Response** (200 OK):
```json
{
  "sources": [
    {
      "id": 1,
      "name": "We Work Remotely",
      "url": "https://weworkremotely.com",
      "source_type": "job_board",
      "scraping_permitted": true,
      "last_fetched_at": "2026-12-01T08:00:00Z"
    }
  ]
}
```

### POST /admin/sources

Add a new job source (e.g., a company careers page).

**Request**:
```json
{
  "name": "Acme Corp Careers",
  "url": "https://acme.com/careers",
  "source_type": "careers_page",
  "scraping_permitted": true
}
```

**Response** (201 Created): Created source object.

### GET /admin/audit

List recent audit log entries.

**Response** (200 OK):
```json
{
  "entries": [
    {
      "id": 7,
      "admin_id": 1,
      "action": "publish",
      "target_type": "job",
      "target_id": 42,
      "details": "Published 'Senior Product Designer'",
      "created_at": "2026-12-01T14:30:00Z"
    }
  ]
}
```

## Data Contracts

### Job (admin)

| Field | Type | Notes |
|-------|------|-------|
| id | integer | |
| title | string | Editable |
| company | string | Editable |
| location | string | Editable |
| description | string | Editable |
| application_url | string | Editable, URL |
| source | string | Read-only after creation |
| source_url | string | Read-only after creation |
| verification_status | string | "unverified", "verified", "rejected" |
| publish_date | string\|null | Set on publish |

### JobSource

| Field | Type | Notes |
|-------|------|-------|
| id | integer | |
| name | string | Editable |
| url | string | Editable |
| source_type | string | "job_board" or "careers_page" |
| scraping_permitted | boolean | |
| last_fetched_at | string\|null | |
