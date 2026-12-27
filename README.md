# LabLend

Equipment lending platform for university labs, supporting students and lab assistants with role-based access, loan approvals/returns, and scheduled overdue reminders.

- Live URL: <add HTTPS URL if deployed on school server, or "Local Docker Compose deployment">

## Screenshots
Add screenshots under `docs/` (e.g., `docs/equipment-catalog.png`, `docs/loans-dashboard.png`, `docs/swagger-docs.png`) and link them here.

## Architecture
`frontend/` (Vue 3 + Vite + Pinia + Vue Router) -> `api/` (NestJS + Prisma + JWT/Guards + `@nestjs/schedule`) -> `db/` (PostgreSQL 16)

## Run it locally
1. `cp .env.example .env` (and set strong local values)
2. `docker compose up --build`
3. Open `http://localhost:5173` (or your configured frontend port)

## Environment variables
| Name | Purpose | Example |
| --- | --- | --- |
| `POSTGRES_USER` | PostgreSQL superuser/app user | `lab_user` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `change_me_db_password` |
| `POSTGRES_DB` | Database name | `lab_lend` |
| `DATABASE_URL` | Prisma connection string | `postgresql://lab_user:change_me_db_password@db:5432/lab_lend?schema=public` |
| `JWT_SECRET` | Signing secret for access tokens | `change_me_jwt_secret` |
| `VITE_API_URL` | Base URL used by the Vue app | `http://localhost:3000` |

## Test accounts
| Role | Email | Password |
| --- | --- | --- |
| Student | `<seeded-student-email>` | `<seeded-password>` |
| Lab Assistant | `<seeded-staff-email>` | `<seeded-password>` |

## API documentation
Swagger UI is available at `/api/docs` (e.g., `http://localhost:3000/api/docs`) with Bearer JWT authentication.

## Tests
- Unit tests (from `api/`): `npm test`
- E2E tests (from `api/`): `npx vitest run --config vitest.config.e2e.ts`
- Build check (from `api/`): `npm run build`