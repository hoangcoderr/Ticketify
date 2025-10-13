# UserService - Environment Configuration

This service uses a shared .env file at the Server root, loaded automatically by spring-dotenv.

Using .env
- Copy .env.example (in Server root) to .env
- Fill in the USER_* variables and JWT_* secrets

Required variables
- USER_SERVER_PORT (default 8080)
- USER_DB_HOST (default localhost)
- USER_DB_PORT (default 3306)
- USER_DB_NAME (default user_service)
- USER_DB_USERNAME (default root)
- USER_DB_PASSWORD (no default)
- JWT_DURATION (default 3600)
- JWT_SECRET (no default; set a strong secret)
- Shared: DB_USE_SSL, DB_REQUIRE_SSL, JPA_DDL_AUTO, SHOW_SQL

Quick start
1) Copy .env.example to .env at D:\Coding\java\Ticketify\Server
2) Set DB credentials, USER_* values, and JWT secrets
3) Run:
   mvn -f D:\Coding\java\Ticketify\Server\UserService clean spring-boot:run