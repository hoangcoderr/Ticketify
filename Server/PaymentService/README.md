# PaymentService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the PAYMENT_* variables, and SEPAY_WEBHOOK_API_KEY if used

Required variables
- PAYMENT_SERVER_PORT (default 8083)
- PAYMENT_DB_HOST (default localhost)
- PAYMENT_DB_PORT (default 3306)
- PAYMENT_DB_NAME (default payment_service_db)
- PAYMENT_DB_USERNAME (default root)
- PAYMENT_DB_PASSWORD (no default)
- SEPAY_WEBHOOK_API_KEY (no default)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials, PAYMENT_* values and SEPAY_WEBHOOK_API_KEY
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\PaymentService clean spring-boot:run

## Payout APIs

The payout workflow lets organizers request withdrawals once their events are completed and gives admins full visibility over the queue.

### Organizer endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/payments/payouts/request` | Organizer triggers a payout for an event (requires `X-User-Id`). |
| `GET` | `/api/payments/payouts/organizers/me` | Paginated history of the organizer’s payout requests. Supports `status`, `page`, `size` query params. |

### Admin endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/payments/payouts` | Admin list with optional `status`, `startDate`, `endDate`, paging params. |
| `PUT` | `/api/payments/payouts/{payoutRequestId}/status` | Update status to `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, or `CANCELLED` (optional `note`). |

Statuses progress from **Chưa xử lý** (`PENDING`) → **Đang xử lý** (`PROCESSING`) → **Đã xử lý** (`COMPLETED`). Admins can also mark failures (`FAILED`) which stores the note for audit. Completing a payout will update event revenue totals and emit the existing `PayoutCompletedEvent`.