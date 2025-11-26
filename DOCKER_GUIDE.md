# Hướng Dẫn Chạy Ticketify với Docker

## 📋 Yêu Cầu

- Docker Desktop đã cài đặt và đang chạy
- Docker Compose v3.8 trở lên
- Ít nhất 8GB RAM khả dụng
- Ít nhất 20GB dung lượng ổ cứng

## 🚀 Cách Chạy

### 1. Build tất cả các service backend

Trước khi chạy Docker, bạn cần build các file JAR cho tất cả các service backend:

```bash
# Build từng service
cd Server/eureka-server
mvnw clean package -DskipTests
cd ../..

cd Server/api-gateway
mvnw clean package -DskipTests
cd ../..

cd Server/UserService
mvnw clean package -DskipTests
cd ../..

cd Server/EventService
mvnw clean package -DskipTests
cd ../..

cd Server/TicketService
mvnw clean package -DskipTests
cd ../..

cd Server/PaymentService
mvnw clean package -DskipTests
cd ../..

cd Server/OrderService
mvnw clean package -DskipTests
cd ../..

cd Server/NotificationService
mvnw clean package -DskipTests
cd ../..
```

**Hoặc sử dụng script tự động (nếu có):**

```bash
# Windows
build-all-services.bat

# Linux/Mac
./build-all-services.sh
```

### 2. Cấu hình biến môi trường

Copy file `.env.docker` thành `.env` hoặc chỉnh sửa trực tiếp file `.env.docker`:

```bash
cp .env.docker .env
```

**Lưu ý:** Kiểm tra và cập nhật các giá trị sau trong file `.env`:

- `JWT_SECRET`: Secret key cho JWT (nên thay đổi trong production)
- `CLOUDINARY_*`: Thông tin Cloudinary của bạn
- `SEPAY_*`: Thông tin SePay của bạn
- `MAIL_*`: Thông tin email SMTP của bạn
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth Client ID

### 3. Chạy toàn bộ hệ thống

```bash
# Sử dụng file .env.docker
docker-compose -f docker-compose.full.yml --env-file .env.docker up -d

# Hoặc nếu đã copy thành .env
docker-compose -f docker-compose.full.yml up -d
```

### 4. Kiểm tra trạng thái

```bash
# Xem logs của tất cả services
docker-compose -f docker-compose.full.yml logs -f

# Xem logs của một service cụ thể
docker-compose -f docker-compose.full.yml logs -f user-service

# Kiểm tra trạng thái các container
docker-compose -f docker-compose.full.yml ps
```

### 5. Truy cập các service

Sau khi tất cả container đã chạy thành công:

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8000
- **Eureka Dashboard**: http://localhost:8761
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)
- **MySQL**: localhost:3307 (root/[empty password])

## 🛑 Dừng và Xóa

```bash
# Dừng tất cả services
docker-compose -f docker-compose.full.yml stop

# Dừng và xóa containers
docker-compose -f docker-compose.full.yml down

# Dừng, xóa containers và volumes (XÓA DỮ LIỆU)
docker-compose -f docker-compose.full.yml down -v
```

## 🔧 Chạy Từng Phần

### Chỉ chạy Infrastructure (MySQL + RabbitMQ)

```bash
docker-compose -f docker-compose.infrastructure.yml up -d
```

### Chỉ chạy Backend Services (không có Frontend)

```bash
docker-compose -f docker-compose.yml up -d
```

## 📝 Lưu Ý Quan Trọng

### 1. Thứ tự khởi động

Docker Compose đã được cấu hình với `depends_on` và `healthcheck` để đảm bảo thứ tự khởi động đúng:

1. MySQL & RabbitMQ
2. Eureka Server
3. Các Backend Services
4. API Gateway
5. Frontend

### 2. Thời gian khởi động

- Lần đầu tiên chạy sẽ mất 5-10 phút để:
  - Pull các Docker images
  - Build các services
  - Khởi tạo database
  - Đăng ký services với Eureka

- Các lần sau sẽ nhanh hơn (2-3 phút)

### 3. Kiểm tra Eureka

Truy cập http://localhost:8761 và đảm bảo tất cả các service đã đăng ký:

- USER-SERVICE
- EVENT-SERVICE
- TICKET-SERVICE
- PAYMENT-SERVICE
- ORDER-SERVICE
- NOTIFICATION-SERVICE
- API-GATEWAY

### 4. Database

- Các database sẽ được tự động tạo từ các file SQL trong `Server/SQL/`
- Dữ liệu được lưu trong Docker volume `mysql_data`
- Để reset database: `docker-compose -f docker-compose.full.yml down -v`

### 5. Networking

Tất cả services chạy trong cùng một Docker network `ticketify-net`, cho phép:

- Services giao tiếp với nhau qua tên container
- Frontend gọi API qua API Gateway
- API Gateway route requests đến các services thông qua Eureka

## 🐛 Troubleshooting

### Service không khởi động

```bash
# Xem logs chi tiết
docker-compose -f docker-compose.full.yml logs [service-name]

# Restart một service cụ thể
docker-compose -f docker-compose.full.yml restart [service-name]
```

### Database connection failed

```bash
# Kiểm tra MySQL đã sẵn sàng
docker exec mysql-db mysqladmin ping -h localhost -uroot

# Kiểm tra databases đã được tạo
docker exec mysql-db mysql -uroot -e "SHOW DATABASES;"
```

### Service không đăng ký với Eureka

```bash
# Kiểm tra Eureka logs
docker-compose -f docker-compose.full.yml logs eureka-server

# Restart service
docker-compose -f docker-compose.full.yml restart [service-name]
```

### Port đã được sử dụng

Nếu port bị conflict, chỉnh sửa file `docker-compose.full.yml`:

```yaml
ports:
  - "NEW_PORT:CONTAINER_PORT"
```

### Rebuild một service

```bash
# Rebuild và restart một service
docker-compose -f docker-compose.full.yml up -d --build [service-name]

# Rebuild tất cả
docker-compose -f docker-compose.full.yml up -d --build
```

## 🔐 Bảo Mật

**QUAN TRỌNG:** Trước khi deploy production:

1. Thay đổi `JWT_SECRET` thành giá trị ngẫu nhiên mạnh
2. Đặt password cho MySQL (`DB_PASSWORD`)
3. Thay đổi RabbitMQ credentials
4. Không commit file `.env` vào Git
5. Sử dụng Docker secrets hoặc environment variables từ CI/CD

## 📊 Monitoring

### Xem resource usage

```bash
docker stats
```

### Xem logs realtime

```bash
# Tất cả services
docker-compose -f docker-compose.full.yml logs -f

# Một service cụ thể
docker-compose -f docker-compose.full.yml logs -f user-service

# Số dòng logs cụ thể
docker-compose -f docker-compose.full.yml logs --tail=100 user-service
```

## 🔄 Update và Maintenance

### Update một service

```bash
# 1. Build lại JAR file
cd Server/[ServiceName]
mvnw clean package -DskipTests

# 2. Rebuild và restart container
cd ../..
docker-compose -f docker-compose.full.yml up -d --build [service-name]
```

### Backup Database

```bash
# Backup
docker exec mysql-db mysqldump -uroot --all-databases > backup.sql

# Restore
docker exec -i mysql-db mysql -uroot < backup.sql
```

### Clean up

```bash
# Xóa unused images
docker image prune -a

# Xóa unused volumes
docker volume prune

# Xóa tất cả (cẩn thận!)
docker system prune -a --volumes
```
