# Data Model: Remote Job Board with Admin Job Approval

## Entities

### Job

Represents a remote job listing.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | integer | Yes | Primary key, auto-increment | Unique job identifier |
| title | string | Yes | Max 255 chars, non-empty | Job title |
| company | string | Yes | Max 255 chars, non-empty | Hiring company name |
| location | string | Yes | Max 255 chars | Job location (e.g., "Remote", "Worldwide") |
| description | text | Yes | Non-empty | Full job description |
| application_url | string | Yes | Valid URL, unique | Link to apply |
| source | string | Yes | Max 100 chars | Source name (e.g., "We Work Remotely") |
| source_url | string | Yes | Valid URL | Original source page URL |
| verification_status | string | Yes | One of: "unverified", "verified", "rejected" | Current verification state |
| publish_date | datetime | Nullable | Set when status becomes "verified" | When the job was published |
| created_at | datetime | Yes | Default: now | When the record was created |
| updated_at | datetime | Yes | Default: now, auto-update | Last modification time |
| merged_from | integer | Nullable | References Job.id | ID of a duplicate job merged into this one |

### JobSource

Represents an approved external job source.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | integer | Yes | Primary key, auto-increment | Unique source identifier |
| name | string | Yes | Max 100 chars, unique | Source display name |
| url | string | Yes | Valid URL | Source base URL |
| source_type | string | Yes | One of: "job_board", "careers_page" | Type of source |
| scraping_permitted | boolean | Yes | Default: false | Whether scraping is allowed |
| last_fetched_at | datetime | Nullable | Last successful fetch time | |
| fetch_interval_hours | integer | Yes | Default: 24, min 1 | How often to fetch |
| created_at | datetime | Yes | Default: now | |

### Admin

Represents an authenticated administrator.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | integer | Yes | Primary key, auto-increment | Unique admin identifier |
| email | string | Yes | Valid email, unique | Admin email address |
| password_hash | string | Yes | Non-empty | bcrypt hash |
| created_at | datetime | Yes | Default: now | |
| last_login_at | datetime | Nullable | |

### AuditLog

Records admin actions for compliance and auditing.

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| id | integer | Yes | Primary key, auto-increment | Unique log identifier |
| admin_id | integer | Yes | References Admin.id | Admin who performed the action |
| action | string | Yes | One of: "fetch", "review", "edit", "publish", "reject", "add_source", "remove_source" | Action type |
| target_type | string | Yes | One of: "job", "source" | Entity type acted on |
| target_id | integer | Yes | ID of the target entity | |
| details | text | Nullable | JSON or free-form description | Additional context |
| created_at | datetime | Yes | Default: now | |

## Relationships

- **Job → JobSource**: A job belongs to one source (many-to-one via source name/URL matching; no foreign key in MVP for simplicity)
- **Job → Job (self)**: `merged_from` references a duplicate job merged into this one (one-to-one optional)
- **AuditLog → Admin**: Each log entry references the admin who performed the action (many-to-one)
- **JobSource → many Jobs**: A source can produce many jobs (one-to-many)

## State Transitions (Job)

```
unverified ──(admin reviews)──► unverified   (no change, just reviewed)
unverified ──(admin edits)─────► unverified  (edits saved, still unverified)
unverified ──(admin publishes)─► verified    (publish_date set)
unverified ──(admin rejects)───► rejected
verified  ──(admin removes)────► rejected    (unpublish)
```

## Validation Rules from Requirements

- **FR-003**: Newly fetched jobs start with `verification_status = "unverified"` and no `publish_date`.
- **FR-004**: An admin may edit any job field before publishing (title, company, location, description, application_url, source, source_url).
- **FR-005**: A job appears publicly only when `verification_status = "verified"` and `publish_date` is set.
- **FR-006**: Jobs are only fetched from `JobSource` rows where `scraping_permitted = true`.
- **FR-008**: Every published job retains its `source` and `source_url` for attribution.
- **Q1:A**: Duplicate jobs are merged — the surviving job keeps its ID, and the duplicate's ID is recorded in `merged_from`.
- **Q2:B**: Jobs do not auto-expire; `publish_date` is never cleared automatically.
- **Q3:A**: Admin authentication uses `email` + `password_hash` (bcrypt).
