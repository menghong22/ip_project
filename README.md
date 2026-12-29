# LabLend

Equipment lending platform for university labs, supporting students and lab assistants with role-based access, loan approvals/returns, and scheduled overdue reminders.

- Live URL: Local Docker Compose deployment (`http://localhost:5173`)

## Screenshots
![Equipment Catalog](docs/1.%20Equipment-Catalog.png)
![Equipment Detail](docs/2.%20Equipment-Detail.png)
![Loan Request Form](docs/3.%20Loan-Request-Form.png)
![My Loans](docs/4.%20My-Loans.png)
![Lab Assistant Dashboard](docs/5.%20Lab-Assistant-Dashboard.png)

## Architecture
`frontend/` (Vue 3 + Vite + Pinia + Vue Router) -> `api/` (NestJS + Prisma + JWT/Guards + `@nestjs/schedule`) -> `db/` (PostgreSQL 16)

## Run it locally
1. `cp .env.example .env` (and set strong local values)
2. `docker compose up -d --build`
3. Open `http://localhost:5173`

## Environment variables
| Name | Purpose | Example |
| --- | --- | --- |
| `POSTGRES_USER` | PostgreSQL superuser/app user | `lab_user` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `dev_secret` |
| `POSTGRES_DB` | Database name | `lab_lend` |
| `DATABASE_URL` | Prisma connection string | `postgresql://lab_user:dev_secret@db:5432/lab_lend?schema=public` |
| `JWT_SECRET` | Signing secret for access tokens | `dev_jwt_secret` |
| `VITE_API_URL` | Base URL used by the Vue app | `http://localhost:3000` |

## Test accounts
| Role | Email | Password |
| --- | --- | --- |
| Student | `student@gmail.com` | `student` |
| Lab Assistant | `assistant@gmail.com` | `assistant` |

## API documentation
Swagger UI is available at `/api/docs` (e.g., `http://localhost:3000/api/docs`) with Bearer JWT authentication.

## Tests
- Unit tests (from `api/`): `npm test`
- E2E tests (from `api/`): `npx vitest run --config vitest.config.e2e.ts`
- Build check (from `api/`): `npm run build`