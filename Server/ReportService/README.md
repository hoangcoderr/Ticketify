# ReportService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the REPORT_* variables (and shared DB flags if needed)

Required variables
- REPORT_SERVER_PORT (default 8086)
- REPORT_DB_HOST (default localhost)
- REPORT_DB_PORT (default 3306)
- REPORT_DB_NAME (default report_service)
- REPORT_DB_USERNAME (default root)
- REPORT_DB_PASSWORD (no default)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials and REPORT_* values
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\ReportService clean spring-boot:run