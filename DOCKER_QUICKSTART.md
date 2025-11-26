# 🚀 Docker Quick Start - Ticketify

## Chạy Nhanh (3 Bước)

### 1️⃣ Build tất cả services

**Windows:**
```bash
build-all-services.bat
```

**Linux/Mac:**
```bash
chmod +x build-all-services.sh
./build-all-services.sh
```

### 2️⃣ Cấu hình environment

```bash
# Copy file .env.docker thành .env
cp .env.docker .env

# Hoặc chỉnh sửa trực tiếp .env.docker nếu cần
```

### 3️⃣ Chạy Docker

```bash
docker-compose -f docker-compose.full.yml --env-file .env.docker up -d
```

## ✅ Kiểm Tra

Đợi 3-5 phút để tất cả services khởi động, sau đó:

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8000
- **Eureka**: http://localhost:8761
- **RabbitMQ**: http://localhost:15672 (guest/guest)

## 🛑 Dừng

```bash
# Dừng tất cả
docker-compose -f docker-compose.full.yml down

# Dừng và xóa dữ liệu
docker-compose -f docker-compose.full.yml down -v
```

## 📝 Xem Logs

```bash
# Tất cả services
docker-compose -f docker-compose.full.yml logs -f

# Một service cụ thể
docker-compose -f docker-compose.full.yml logs -f user-service
```

## 🔧 Các Tùy Chọn Khác

### Chỉ chạy Infrastructure (MySQL + RabbitMQ)
```bash
docker-compose -f docker-compose.infrastructure.yml up -d
```

### Chỉ chạy Backend (không có Frontend)
```bash
docker-compose -f docker-compose.yml up -d
```

## ⚠️ Lưu Ý

1. **Lần đầu chạy**: Mất 5-10 phút để build và khởi động
2. **Kiểm tra Eureka**: Truy cập http://localhost:8761 để đảm bảo tất cả services đã đăng ký
3. **Port conflicts**: Nếu port bị trùng, chỉnh sửa trong `docker-compose.full.yml`

## 📖 Hướng Dẫn Chi Tiết

Xem file `DOCKER_GUIDE.md` để biết thêm chi tiết về:
- Troubleshooting
- Monitoring
- Security
- Maintenance
