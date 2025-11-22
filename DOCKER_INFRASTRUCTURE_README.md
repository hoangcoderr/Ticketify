# Docker Infrastructure Setup - RabbitMQ & MySQL

Hướng dẫn sử dụng Docker cho RabbitMQ và MySQL trong dự án Ticketify.

## Cấu trúc Files

- `docker-compose.yml` - File chính chứa tất cả services (RabbitMQ, MySQL, Eureka, API Gateway)
- `docker-compose.infrastructure.yml` - File chỉ chứa RabbitMQ và MySQL (dùng khi chỉ cần infrastructure)

## Cách sử dụng

### Option 1: Chạy chỉ RabbitMQ và MySQL

```bash
docker-compose -f docker-compose.infrastructure.yml up -d
```

### Option 2: Chạy tất cả services (bao gồm RabbitMQ, MySQL, Eureka, API Gateway)

```bash
docker-compose up -d
```

### Kiểm tra trạng thái

```bash
# Xem logs
docker-compose -f docker-compose.infrastructure.yml logs -f

# Kiểm tra containers đang chạy
docker-compose -f docker-compose.infrastructure.yml ps
```

## Thông tin kết nối

### RabbitMQ

- **AMQP Port**: `5672`
- **Management UI**: http://localhost:15672
- **Username**: `guest`
- **Password**: `guest`

### MySQL

- **Port**: `3307` (mapped từ 3306 trong container)
- **Host**: `localhost` (từ host machine) hoặc `mysql-db` (từ container khác)
- **Root Password**: (rỗng, có thể set qua biến môi trường `DB_PASSWORD`)
- **Databases**: 
  - `user_service`
  - `event_service`
  - `order_service`
  - `ticket_service`
  - `payment_service`
  - `notification_service`
  - `report_service`

## Khởi tạo Databases

Các file SQL trong thư mục `Server/SQL/` sẽ được tự động chạy khi MySQL container khởi động lần đầu:

- `user_service_database.sql`
- `event_service_database.sql`
- `order_service_database.sql`
- `ticket_service_database.sql`
- `payment_service_database.sql`
- `notification_service_database.sql`
- `report_service_database.sql`

**Lưu ý**: MySQL chỉ chạy các script trong `/docker-entrypoint-initdb.d` khi volume `mysql_data` chưa tồn tại. Nếu bạn muốn chạy lại các script:

1. Xóa volume: `docker volume rm ticketify_mysql_data`
2. Hoặc xóa container và volume: `docker-compose -f docker-compose.infrastructure.yml down -v`

## Dừng và xóa

```bash
# Dừng containers (giữ data)
docker-compose -f docker-compose.infrastructure.yml down

# Dừng và xóa volumes (xóa data)
docker-compose -f docker-compose.infrastructure.yml down -v
```

## Troubleshooting

### MySQL không khởi động

- Kiểm tra port 3307 có đang được sử dụng không
- Xem logs: `docker-compose -f docker-compose.infrastructure.yml logs mysql-db`

### RabbitMQ không kết nối được

- Kiểm tra port 5672 và 15672 có đang được sử dụng không
- Xem logs: `docker-compose -f docker-compose.infrastructure.yml logs rabbitmq`

### Databases không được tạo

- Đảm bảo các file SQL có trong thư mục `Server/SQL/`
- Kiểm tra logs MySQL để xem có lỗi khi chạy scripts không
- Nếu volume đã tồn tại, cần xóa volume và khởi động lại

## Environment Variables

Tạo file `.env` trong thư mục gốc để set password cho MySQL (optional):

```env
DB_PASSWORD=your_password_here
```

Nếu không set, MySQL sẽ chạy với empty password (đã được cấu hình `MYSQL_ALLOW_EMPTY_PASSWORD=yes`).

