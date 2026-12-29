# API Contract — Lab Equipment Lending (LabLend)

**Base URL:** `http://localhost:3000`
**Content-Type:** `application/json`

## Endpoints

| Method | Path | Who can call | Request body | Success | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- |
| GET | `/users` | lab_assistant (M3) | - | `200 User[]` | `400` |
| GET | `/users/:id` | self, lab_assistant (M3) | - | `200 User` | `404` |
| POST | `/users` | public | `{ name, email, password, role? }` | `201 User` | `400` |
| PATCH | `/users/:id` | self, lab_assistant (M3) | `{ name?, email? }` | `200 User` | `400, 404` |
| DELETE | `/users/:id` | lab_assistant (M3) | - | `204` | `404` |
| GET | `/equipment` | public | - | `200 Equipment[]` | `400` |
| GET | `/equipment/:id` | public | - | `200 Equipment` | `404` |
| POST | `/equipment` | lab_assistant (M3) | `{ name, category, serialNumber, specs }` | `201 Equipment` | `400` |
| PATCH | `/equipment/:id` | lab_assistant (M3) | `{ name?, category?, status?, specs? }` | `200 Equipment` | `400, 404` |
| DELETE | `/equipment/:id` | lab_assistant (M3) | - | `204` | `404` |
| GET | `/loans` | student / lab_assistant (M3) | - | `200 Loan[]` | `400` |
| GET | `/loans/:id` | owner, lab_assistant (M3) | - | `200 Loan` | `404` |
| POST | `/loans` | student (M3) | `{ userId, equipmentId, borrowDate, returnDate }` | `201 Loan` | `400, 404` |
| PATCH | `/loans/:id` | owner, lab_assistant (M3) | `{ status?, rejectionReason?, returnDate? }` | `200 Loan` | `400, 404` |
| DELETE | `/loans/:id` | owner, lab_assistant (M3) | - | `204` | `404` |

## Standard Error Format

All error responses return JSON in this format:

```json
{
  "statusCode": 400,
  "message": ["serialNumber must be a string"],
  "error": "Bad Request"
}
```