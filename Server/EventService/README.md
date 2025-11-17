# EventService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the EVENT_* variables (and shared DB flags if needed)

Required variables
- EVENT_SERVER_PORT (default 8081)
- EVENT_DB_HOST (default localhost)
- EVENT_DB_PORT (default 3306)
- EVENT_DB_NAME (default event_service)
- EVENT_DB_USERNAME (default root)
- EVENT_DB_PASSWORD (no default)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials and EVENT_* values
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\EventService clean spring-boot:run
