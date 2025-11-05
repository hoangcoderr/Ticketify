# Hướng dẫn Migration: Chuyển Security lên API Gateway

## 📋 Tổng quan

Đã chuyển logic xác thực JWT (JWT Validation) từ các service con lên `api-gateway` để thực hiện **Bảo mật Tập trung** (Centralized Security).

## ✅ Các thay đổi đã thực hiện

### 1. API Gateway - Thêm Security Layer

#### 1.1. Dependencies mới (`api-gateway/pom.xml`)
```xml
<!-- Security dependencies for JWT validation -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<!-- JWT dependencies -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.6</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.6</version>
    <scope>runtime</scope>
</dependency>
```

#### 1.2. Configuration (`api-gateway/application.properties`)
```properties
# JWT Security Configuration
jwt.secret=${JWT_SECRET:YOUR_DEFAULT_SECRET_FOR_LOCAL_RUN}

# Danh sách các API công khai (public) không cần token
app.security.public-routes=/api/users/auth/login,/api/users/auth/signup,/api/events,/api/events/search,/api/payments/sepay/webhook
```

#### 1.3. Các file Java mới
- `server.apigateway.security.JwtUtils` - Xác thực và giải mã JWT token
- `server.apigateway.filter.AuthenticationFilter` - Global filter để xác thực và thêm headers
- `server.apigateway.config.SecurityConfig` - Disable CSRF cho reactive gateway

### 2. OrderService - Loại bỏ Security Layer

#### 2.1. Dependencies đã xóa
- `spring-boot-starter-security`
- `jjwt-api`, `jjwt-impl`, `jjwt-jackson`

#### 2.2. Files đã xóa
- `SecurityConfig.java`
- `JwtUtils.java`
- `JwtAuthenticationFilter.java`
- `UserPrincipal.java`

#### 2.3. Controller cập nhật
```java
// TRƯỚC:
@PostMapping
public ResponseEntity<OrderResponse> createOrder(
    @Valid @RequestBody CreateOrderRequest request,
    @AuthenticationPrincipal UserPrincipal currentUser
) {
    String customerId = currentUser.getId();
    // ...
}

// SAU:
@PostMapping
public ResponseEntity<OrderResponse> createOrder(
    @Valid @RequestBody CreateOrderRequest request,
    @RequestHeader("X-User-Id") String customerId,
    @RequestHeader("X-User-Email") String customerEmail,
    @RequestHeader("X-User-Name") String customerName
) {
    // ...
}
```

#### 2.4. Service cập nhật
Interface và implementation đã được cập nhật để nhận `customerId` từ header thay vì từ SecurityContext.

## 🔄 Luồng xác thực mới

```
┌─────────┐          ┌─────────────┐          ┌──────────────┐
│ Client  │          │ API Gateway │          │ OrderService │
└────┬────┘          └──────┬──────┘          └──────┬───────┘
     │                      │                        │
     │ 1. POST /api/orders  │                        │
     │ Authorization: Bearer <token>                 │
     ├─────────────────────>│                        │
     │                      │                        │
     │                      │ 2. Validate JWT        │
     │                      │    Extract claims      │
     │                      │                        │
     │                      │ 3. Add headers:        │
     │                      │    X-User-Id           │
     │                      │    X-User-Email        │
     │                      │    X-User-Name         │
     │                      │    X-User-Roles        │
     │                      │                        │
     │                      │ 4. Forward request     │
     │                      ├───────────────────────>│
     │                      │                        │
     │                      │                        │ 5. Read headers
     │                      │                        │    Process request
     │                      │                        │
     │                      │ 6. Response            │
     │                      │<───────────────────────┤
     │                      │                        │
     │ 7. Response          │                        │
     │<─────────────────────┤                        │
     │                      │                        │
```

## 🎯 Lợi ích

### 1. Bảo mật tập trung
- JWT_SECRET chỉ cần quản lý ở 1 nơi (API Gateway)
- Giảm rủi ro lộ key

### 2. Code đơn giản hơn
- Service con (OrderService, TicketService...) không cần security code
- Tập trung vào business logic

### 3. Hiệu suất
- Token chỉ được validate 1 lần tại Gateway
- Giảm overhead ở service con

### 4. Dễ bảo trì
- Thay đổi security policy chỉ cần sửa ở Gateway
- Không cần cập nhật tất cả services

## 🔧 Cấu hình biến môi trường

Đảm bảo file `.env` có:
```env
JWT_SECRET=your-secret-key-here-must-be-at-least-256-bits
```

## 📝 Lưu ý quan trọng

### 1. Public Routes
Các route sau KHÔNG cần authentication:
- `/api/users/auth/login`
- `/api/users/auth/signup`
- `/api/events` (GET - xem danh sách sự kiện)
- `/api/events/search` (GET - tìm kiếm sự kiện)
- `/api/payments/sepay/webhook` (POST - webhook từ payment gateway)

Để thêm route mới, cập nhật `app.security.public-routes` trong `application.properties`.

### 2. Headers từ Gateway
Service con PHẢI đọc các headers sau:
- `X-User-Id` - ID của user đã xác thực
- `X-User-Email` - Email của user
- `X-User-Name` - Tên của user
- `X-User-Roles` - Roles/permissions (nếu có)

### 3. Network Security
Trong môi trường production:
- Service con chỉ nên accept request từ Gateway (sử dụng network isolation)
- Không expose service con ra internet
- Chỉ Gateway được public

## 🧪 Testing

### Test với cURL

#### 1. Login để lấy token
```bash
curl -X POST http://localhost:8000/api/users/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 2. Tạo order với token
```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "eventId": "evt123",
    "sessionId": "ses456",
    "items": [
      {
        "ticketTypeId": "tt789",
        "quantity": 2
      }
    ],
    "customerPhone": "+84123456789"
  }'
```

#### 3. Test public route (không cần token)
```bash
curl http://localhost:8000/api/events
```

#### 4. Test protected route without token (sẽ lỗi 401)
```bash
curl -X POST http://localhost:8000/api/orders \
  -H "Content-Type: application/json" \
  -d '{...}'
```

Response:
```
401 Unauthorized
```

## 🚀 Triển khai (Deployment)

### Docker Compose
Đảm bảo `docker-compose.yml` có:

```yaml
services:
  api-gateway:
    environment:
      - JWT_SECRET=${JWT_SECRET}
    # ...

  order-service:
    # Không cần JWT_SECRET nữa
    # ...
```

### Khởi động lại services
```bash
# Build lại
cd api-gateway && mvn clean package -DskipTests
cd ../OrderService && mvn clean package -DskipTests

# Restart Docker
docker-compose up -d --build api-gateway order-service
```

## 🔍 Troubleshooting

### Lỗi: "Invalid JWT token"
- Kiểm tra JWT_SECRET có giống nhau ở UserService và API Gateway không
- Kiểm tra token có expired không
- Kiểm tra format header: `Authorization: Bearer <token>`

### Lỗi: "Missing authorization header"
- Đảm bảo gửi header `Authorization`
- Kiểm tra route có trong danh sách public không

### Lỗi: OrderService báo "Missing X-User-Id header"
- Gateway filter có chạy không?
- Check logs của Gateway
- Kiểm tra request có đi qua Gateway không (đừng call trực tiếp OrderService)

## 📊 Status các Services

| Service | Security Config | JWT Validation | Ghi chú |
|---------|----------------|----------------|---------|
| UserService | ✅ Có | ✅ Có | Vẫn giữ (cho login/signup) |
| API Gateway | ✅ Có | ✅ Có | **MỚI - Centralized Security** |
| OrderService | ❌ Không | ❌ Không | **ĐÃ XÓA - Đọc headers từ Gateway** |
| TicketService | ❌ Không | ❌ Không | Không có từ đầu |
| EventService | ❌ Không | ❌ Không | Không có từ đầu |
| PaymentService | ❌ Không | ❌ Không | Không có từ đầu |
| NotificationService | ❌ Không | ❌ Không | Không có từ đầu |
| ReportService | ❌ Không | ❌ Không | Không có từ đầu |

## 📚 Tài liệu tham khảo

- [Spring Cloud Gateway Documentation](https://spring.io/projects/spring-cloud-gateway)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Microservices Security Patterns](https://microservices.io/patterns/security/access-token.html)
