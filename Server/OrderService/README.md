# OrderService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the ORDER_* variables (and shared DB flags if needed)

Required variables
- ORDER_SERVER_PORT (default 8084)
- ORDER_DB_HOST (default localhost)
- ORDER_DB_PORT (default 3306)
- ORDER_DB_NAME (default order_service)
- ORDER_DB_USERNAME (default root)
- ORDER_DB_PASSWORD (no default)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials and ORDER_* values
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\OrderService clean spring-boot:run