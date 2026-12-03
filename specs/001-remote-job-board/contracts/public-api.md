# Public API Contract

The public Next.js frontend consumes this contract to display approved jobs to visitors.

## Base

All responses are JSON. Public endpoints require no authentication.

## Endpoints

### GET /jobs

List all published (verified) jobs.

**Query Parameters**:
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| q | string | No | Keyword search against title, company, description |
| category | string | No | Filter by job category/location |
| limit | integer | No | Max results (default 50, max 100) |
| offset | integer | No | Pagination offset (default 0) |

**Response** (200 OK):
```json
{
  "jobs": [
    {
      "id": 1,
      "title": "Senior Frontend Engineer",
      "company": "Example Corp",
      "location": "Remote",
      "description": "...",
      "application_url": "https://example.com/apply",
      "source": "We Work Remotely",
      "source_url": "https://weworkremotely.com/jobs/123",
      "publish_date": "2026-12-01T10:00:00Z"
    }
  ],
  "total": 100,
  "limit": 50,
  "offset": 0
}
```

### GET /jobs/:id

Get a single published job by ID.

**Response** (200 OK):
```json
{
  "id": 1,
  "title": "Senior Frontend Engineer",
  "company": "Example Corp",
  "location": "Remote",
  "description": "...",
  "application_url": "https://example.com/apply",
  "source": "We Work Remotely",
  "source_url": "https://weworkremotely.com/jobs/123",
  "publish_date": "2026-12-01T10:00:00Z"
}
```

**Response** (404): Job not found or not published.

## Data Contracts

### Job (public)

| Field | Type | Notes |
|-------|------|-------|
| id | integer | |
| title | string | |
| company | string | |
| location | string | |
| description | string | Full HTML or markdown |
| application_url | string | URL |
| source | string | Source name for attribution |
| source_url | string | Original source URL |
| publish_date | string | ISO 8601 datetime |
