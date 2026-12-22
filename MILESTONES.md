## Milestone 2 (M2) — Backend API & Database Integration
- Built NestJS backend API under `api/` with PostgreSQL (`lab_lend`) and Prisma 8 migrations.
- Implemented raw SQL CRUD services using `pg.Pool` (`UsersService`, `EquipmentService`, `LoansService`) aligned with PostgreSQL `CHECK` constraints instead of legacy enum casts.
- Configured global `ValidationPipe` and CORS in `api/src/main.ts`.
- Verified end-to-end smoke tests (`POST /users`, `POST /equipment`, `POST /loans` flipping equipment to `checked_out`, `PATCH /loans/:id` returning equipment to `available`, `DELETE` cleanup returning `204`, and `400`/`404` error handling).
- Added API documentation in `frontend/docs/api.md` and root `docker-compose.yml`.