# Milestones — LabLend

## Milestone 0 (M0) — Proposal
- `PROPOSAL.md` created with two-sentence problem statement, target users (`student`, `lab_assistant` / staff), and roles.
- User stories defined with acceptance criteria for core flows.
- MVP scope split into must-have and nice-to-have items.
- Core entities (`User`, `Equipment`, `Loan`) and relations documented.
- Stretch feature selected (scheduled overdue reminders).
- **Explain — Story cut from MVP:** Deferred automated overdue-reminder notifications and multi-day calendar conflict reservations from the initial MVP so core auth, catalog browsing, loan requests, and staff approval/return workflows could ship reliably first.

## Milestone 1 (M1) — Frontend Prototype
- Wireframes placed in `docs/`.
- Vue 3 + TypeScript (strict mode) Vite SPA set up with ESLint.
- Multiple routes including catalog, detail view with route parameter, loan request, user loans, and assistant dashboard.
- Forms with client-side validation and visible loading, empty, and error states.
- Pinia store (`labStore.ts`) and service layer initially backed by mock data.
- **Explain — Store vs. component state:** Shared domain data (`equipment`, `loans`, loading/error flags, and auth session state) lives in Pinia (`labStore.ts` and `auth.ts`) so navigation and guards stay consistent across views. Transient UI state—such as form inputs, search/filter text, modal toggles, and submission spinners—stays local inside each component to avoid unnecessary global churn.

## Milestone 2 (M2) — Backend API & Database Integration
- Built NestJS backend API under `api/` with PostgreSQL (`lab_lend`) and Prisma 8 migrations.
- Implemented raw SQL CRUD services using `pg.Pool` (`UsersService`, `EquipmentService`, `LoanService`) aligned with PostgreSQL `CHECK` constraints instead of legacy enum casts.
- Configured global `ValidationPipe` and CORS in `api/src/main.ts`.
- Verified end-to-end smoke tests (`POST /users`, `POST /equipment`, `POST /loans` flipping equipment to `checked_out`, `PATCH /loans/:id` returning equipment to `available`, `DELETE` cleanup returning `204`, and `400`/`404` error handling).
- Added API documentation in `frontend/docs/api.md` and root `docker-compose.yml`.
- **Explain — Entity relation (1-N):** `User` → `Loan` and `Equipment` → `Loan` are modeled as one-to-many (1-N) relations because each loan record belongs to one borrower and one piece of equipment at a time, while a user or equipment item accumulates many historical loan records; foreign keys on `Loan` also make status transitions and ownership checks straightforward.

## Milestone 3 (M3) — Integrated App
- Replaced M1 mock calls in `labStore.ts` with `apiFetch` (`Authorization: Bearer <token>`) and removed the mock error toggle in `EquipmentListView.vue`.
- Implemented registration, login, and logout with hashed passwords (`bcryptjs`) and JWT issuance.
- Added NestJS guards for authentication, roles, and ownership, plus Vue Router route guards and role-based UI hiding in `App.vue`.
- Ran the Week 9 security checklist and documented findings/fixes (`.env` excluded, CORS configured, DTO validation active).
- Completed the practice-session demo and pushed/tagged `m3`.
- **Explain — Token storage:** In `frontend/src/stores/auth.ts`, the JWT access token is stored in `localStorage` so sessions persist across reloads and can be attached as a `Bearer` header. This protects against CSRF (unlike cookies, it is not automatically sent on cross-site requests) but exposes the token to XSS if malicious JavaScript executes in the origin; mitigations include Vue template escaping (no `v-html`), strict TypeScript, and backend authorization guards, with short-lived access tokens plus `HttpOnly`, `SameSite` refresh cookies as a production improvement.

## Milestone 4 (M4) — Feature complete

- End-to-end MVP flows verified (auth, equipment browsing, loan requests, approvals/returns, persistence)
- Stretch feature implemented: scheduled overdue reminders (`@nestjs/schedule`, `RemindersModule`, `RemindersService` with idempotent `overdue_reminded_at` check)
- Swagger / OpenAPI documentation configured at `/api/docs` with Bearer auth
- Unit tests (`vitest`) and e2e tests (`supertest`) passing

### Test & Bug Explanation
- **Chosen test:** `RemindersService` unit test (`marks unreminded overdue loans once and skips already-reminded ones`).
- **Bug it catches:** Prevents duplicate/spam overdue notifications when the cron job runs multiple times or overlaps on the same overdue loan, and catches regressions where the `WHERE overdue_reminded_at IS NULL` guard is accidentally removed from the update query.

## Milestone 5 (M5) — Deployed

- Dockerfiles added for frontend and backend, with root `docker-compose.yml` covering the stack
- Stack verified with `docker compose up --build` (or deployed behind Nginx with HTTPS)
- GitHub Actions workflow (`.github/workflows/ci.yml`) configured to run lint, tests, and build on pushes
- `README.md` completed and `.env.example` committed with no secrets in Git

### Deployment Pipeline Explanation
Between `git push` and a change going live:
1. GitHub receives the push on `main` and triggers `.github/workflows/ci.yml`.
2. CI installs dependencies, runs lint checks, executes unit/e2e tests, and verifies production builds for the API and frontend.
3. On the deployment target (server or local Compose workflow), the latest commit is pulled, Docker images are rebuilt with updated environment variables, and Prisma migrations are applied (`prisma migrate deploy`).
4. Containers restart behind the reverse proxy/port mappings, and health/endpoint checks confirm the new release is serving traffic.