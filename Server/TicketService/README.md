# TicketService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the TICKET_* variables (and shared flags like TIME_ZONE)

Required variables
- TICKET_SERVER_PORT (default 8082)
- TICKET_DB_HOST (default localhost)
- TICKET_DB_PORT (default 3306)
- TICKET_DB_NAME (default ticket_service)
- TICKET_DB_USERNAME (default root)
- TICKET_DB_PASSWORD (no default)
- TIME_ZONE (default Asia/Ho_Chi_Minh)
- TICKET_RESERVATION_DEFAULT_HOLD_MINUTES (default 15)
- TICKET_QR_TTL_MINUTES (default 15)
- TICKET_QR_IMAGE_SIZE (default 320)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials and TICKET_* values
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\TicketService clean spring-boot:run