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