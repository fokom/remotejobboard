# Tasks: Remote Job Board with Admin Job Approval

**Input**: Design documents from `/specs/001-remote-job-board/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: OPTIONAL - not explicitly requested in the feature specification. Test tasks are omitted.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- **Fetchers**: `fetchers/src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan (backend/, frontend/, fetchers/)
- [ ] T002 Initialize Node.js backend project with Express, bcrypt, JWT, better-sqlite3 dependencies in backend/
- [ ] T003 [P] Initialize Python fetchers project with requests, BeautifulSoup4, APScheduler dependencies in fetchers/
- [ ] T004 [P] Initialize Next.js frontend project with React 18+ in frontend/
- [ ] T005 [P] Configure linting and formatting tools for all three runtimes

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T006 Setup SQLite database schema per data-model.md (Job, JobSource, Admin, AuditLog entities and relationships)
- [ ] T007 [P] Implement admin authentication (email/password + bcrypt + JWT) in backend/src/services/auth.js citing data-model.md Admin.email and Admin.password_hash
- [ ] T008 [P] Setup API routing and middleware structure in backend/src/api/
- [ ] T009 Create base models for all entities in backend/src/models/ citing data-model.md entity definitions (Job, JobSource, Admin, AuditLog)
- [ ] T010 Configure error handling and logging infrastructure in backend/src/services/
- [ ] T011 Setup environment configuration management for backend, frontend, and fetchers

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Browse and search remote jobs (Priority: P1) 🎯 MVP

**Goal**: Public visitors can browse, search, and view published remote jobs without authentication

**Independent Test**: Load the public site and verify that job listings appear, can be filtered by keyword/category, and individual job details can be viewed — all without logging in

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create Job model in backend/src/models/job.js citing data-model.md Job.title, Job.company, Job.location, Job.description, Job.application_url, Job.source, Job.source_url, Job.publish_date, Job.verification_status
- [ ] T013 [P] [US1] Implement GET /jobs endpoint in backend/src/api/jobs.js for listing published (verified) jobs with pagination
- [ ] T014 [P] [US1] Implement GET /jobs/:id endpoint in backend/src/api/jobs.js for single job details
- [ ] T015 [US1] Create frontend job listing page in frontend/src/pages/index.js
- [ ] T016 [US1] Create frontend job detail page in frontend/src/pages/jobs/[id].js
- [ ] T017 [US1] Implement search and filter service in frontend/src/services/job-service.js
- [ ] T018 [US1] Connect frontend to backend API for fetching published job data
- [ ] T019 [US1] Add source attribution display on job cards citing data-model.md Job.source and Job.source_url

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently — visitors can browse, search, and view published jobs

---

## Phase 4: User Story 2 - Admin fetches and approves jobs (Priority: P2)

**Goal**: Admin can fetch jobs from approved sources, review and edit them, then publish to the public board

**Independent Test**: Access the admin dashboard, trigger a fetch from an approved source, review and edit a job's fields, publish it, and confirm it appears on the public board

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create JobSource model in backend/src/models/job-source.js citing data-model.md JobSource.name, JobSource.url, JobSource.source_type, JobSource.scraping_permitted
- [ ] T021 [P] [US2] Create AuditLog model in backend/src/models/audit-log.js citing data-model.md AuditLog.admin_id, AuditLog.action, AuditLog.target_type, AuditLog.target_id
- [ ] T022 [US2] Implement POST /admin/fetch endpoint in backend/src/api/admin/fetch.js that triggers Python fetchers from approved sources
- [ ] T023 [US2] Implement GET /admin/jobs/unverified endpoint in backend/src/api/admin/jobs.js for listing jobs awaiting review
- [ ] T024 [US2] Implement PUT /admin/jobs/:id endpoint in backend/src/api/admin/jobs.js for editing job fields before publishing
- [ ] T025 [US2] Implement POST /admin/jobs/:id/publish endpoint in backend/src/api/admin/jobs.js for publishing verified jobs
- [ ] T026 [US2] Implement POST /admin/jobs/:id/reject endpoint in backend/src/api/admin/jobs.js for rejecting jobs
- [ ] T027 [US2] Create Python scraper for We Work Remotely in fetchers/src/scrapers/weworkremotely.py
- [ ] T028 [US2] Create Python aggregator with deduplication in fetchers/src/aggregators/deduplicate.py citing data-model.md Job.merged_from for duplicate merge tracking
- [ ] T029 [US2] Create admin dashboard job review page in frontend/src/pages/admin/review.js (Cloudflare)
- [ ] T030 [US2] Create admin dashboard job edit page in frontend/src/pages/admin/edit.js (Cloudflare)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently — jobs can be fetched, reviewed, edited, published, and appear publicly

---

## Phase 5: User Story 3 - Admin adds company careers page (Priority: P3)

**Goal**: Admin can add company careers pages as job sources for tracking and aggregation

**Independent Test**: Add a company careers page URL in the admin dashboard and verify it is saved as an approved job source

### Implementation for User Story 3

- [ ] T031 [P] [US3] Implement GET /admin/sources endpoint in backend/src/api/admin/sources.js for listing job sources
- [ ] T032 [US3] Implement POST /admin/sources endpoint in backend/src/api/admin/sources.js citing data-model.md JobSource.source_type and JobSource.scraping_permitted
- [ ] T033 [US3] Create admin dashboard source management page in frontend/src/pages/admin/sources.js (Cloudflare)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T034 [P] Run quickstart.md validation scenarios to verify end-to-end functionality
- [ ] T035 [P] Documentation updates across backend/, frontend/, fetchers/
- [ ] T036 Security hardening (input validation, rate limiting, CORS configuration)
- [ ] T037 Performance optimization (static generation for frontend, database indexing)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase completion
  - User stories can proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) — No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) — May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) — May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Setup and Foundational phases have NO story labels
- User Story phases have REQUIRED story labels [US1], [US2], [US3]
- Polish phase has NO story label
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
- data-model.md is the canonical source for field constraints — constrained fields are cited via `data-model.md Entity.field` in implementing tasks
