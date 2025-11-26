# 🚀 Hướng Dẫn Chạy Ticketify

## 📋 Yêu Cầu
- Docker & Docker Compose
- Node.js 20+ (nếu chạy frontend local)
- Java 17+ (nếu chạy backend local)

---

## ⚡ Cách 1: Chạy Backend Docker + Frontend Local (Khuyến nghị cho Development)

### Bước 1: Khởi động Backend Services
```bash
docker-compose up -d
```

Các services sẽ chạy:
- MySQL: `localhost:3307`
- RabbitMQ: `localhost:5672` (UI: `localhost:15672`)
- Eureka: `localhost:8761`
- API Gateway: `localhost:8000`

### Bước 2: Chạy Frontend
Mở terminal mới (Command Prompt hoặc Git Bash):
```bash
cd Web
npm install
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:3000`

### Bước 3: Chạy Backend Services trên IntelliJ
- Mở từng service trong IntelliJ
- Chạy các service: UserService, EventService, TicketService, PaymentService, OrderService, NotificationService
- Các service sẽ tự động đăng ký với Eureka

---

## 🐳 Cách 2: Chạy Toàn Bộ Trong Docker

### Khởi động tất cả services (bao gồm frontend)
```bash
docker-compose -f docker-compose.full.yml up -d --build
```

Truy cập:
- Frontend: `http://localhost:3000`
- API Gateway: `http://localhost:8000`
- Eureka Dashboard: `http://localhost:8761`
- RabbitMQ Management: `http://localhost:15672` (guest/guest)

---

## 🛑 Dừng Services

### Dừng Docker
```bash
# Dừng nhưng giữ data
docker-compose down

# Dừng và xóa tất cả data
docker-compose down -v
```

### Dừng Frontend Local
Nhấn `Ctrl + C` trong terminal đang chạy `npm run dev`

---

## 🔍 Kiểm Tra Services

### Xem logs
```bash
# Xem tất cả logs
docker-compose logs -f

# Xem log của 1 service cụ thể
docker-compose logs -f api-gateway
docker-compose logs -f mysql-db
```

### Kiểm tra services đang chạy
```bash
docker-compose ps
```

### Kiểm tra Eureka Dashboard
Truy cập: `http://localhost:8761`

Tất cả services phải hiển thị status UP

---

## 🔧 Cấu Hình

Tất cả cấu hình nằm trong file `.env` ở thư mục gốc.

### Các biến quan trọng:
- `VITE_API_BASE_URL`: URL của API Gateway (mặc định: `http://localhost:8000`)
- `VITE_GOOGLE_CLIENT_ID`: Google OAuth Client ID
- `VITE_GOOGLE_REDIRECT_URI`: Google OAuth Redirect URI (mặc định: `http://localhost:3000/auth/google/callback`)
- `JWT_SECRET`: Secret key cho JWT
- `DB_PASSWORD`: Password MySQL (để trống nếu không dùng)

---

## ❗ Xử Lý Lỗi Thường Gặp

### 1. Lỗi 404 khi đăng nhập Google
**Nguyên nhân**: Frontend không chạy

**Giải pháp**: 
- Nếu dùng Cách 1: Chạy `npm run dev` trong thư mục Web
- Nếu dùng Cách 2: Đảm bảo đã chạy `docker-compose -f docker-compose.full.yml up`

### 2. Services không kết nối được với MySQL
**Nguyên nhân**: MySQL chưa khởi động xong

**Giải pháp**: Đợi 30-60 giây để MySQL khởi tạo databases, sau đó restart services:
```bash
docker-compose restart api-gateway
```

### 3. Frontend không gọi được API
**Nguyên nhân**: API Gateway chưa chạy hoặc services chưa đăng ký với Eureka

**Giải pháp**: 
- Kiểm tra Eureka Dashboard: `http://localhost:8761`
- Kiểm tra logs: `docker-compose logs -f api-gateway`

### 4. PowerShell execution policy error
**Nguyên nhân**: Windows PowerShell chặn script

**Giải pháp**: Dùng Command Prompt hoặc Git Bash thay vì PowerShell

---

## 📚 Tài Liệu Khác
- [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) - Hướng dẫn chi tiết về Docker
- [DOCKER_QUICKSTART.md](./DOCKER_QUICKSTART.md) - Quick start guide

---

## 🆘 Hỗ Trợ

Nếu gặp vấn đề, kiểm tra:
1. Docker đang chạy: `docker ps`
2. Logs của services: `docker-compose logs -f`
3. Eureka Dashboard: `http://localhost:8761`
4. File `.env` có đầy đủ cấu hình
