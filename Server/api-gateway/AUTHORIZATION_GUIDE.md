# API Gateway Authorization Guide

## Tổng quan

API Gateway của Ticketify sử dụng JWT (JSON Web Token) để xác thực và phân quyền người dùng. Hệ thống phân quyền được quản lý bởi `RouteValidator.java` và `AuthenticationFilter.java`.

## Cấu trúc JWT Token

Token JWT được tạo bởi UserService và chứa các claims sau:

```json
{
  "id": "user-uuid",
  "name": "username",
  "sub": "user-email",
  "role": "ROLE_USER" hoặc "ROLE_ADMIN",
  "iss": "Ticketify.com",
  "iat": timestamp,
  "exp": timestamp,
  "jti": "unique-id"
}
```

### Claims quan trọng:
- **id**: User ID (UUID)
- **name**: Tên người dùng
- **sub**: Email người dùng (subject)
- **role**: Vai trò (ROLE_USER hoặc ROLE_ADMIN)

## Phân loại Routes

### 1. Public Routes (Không cần token)

Các API sau có thể truy cập mà không cần token:

```
- /api/users/auth/login
- /api/users/auth/signup
- /api/events
- /api/events/search
- /api/events/featured
- /api/events/trending
- /api/events/locations/.*
- /api/events/categories
- /api/events/{id}
- /api/ticket-types/session/{sessionId}
- /api/payments/sepay/webhook
```

### 2. User Routes (Cần ROLE_USER hoặc ROLE_ADMIN)

Các API yêu cầu người dùng đã đăng nhập:

```
- /api/orders/**
- /api/users/updateUser/**
- /api/tickets/users/**
```

### 3. Admin Routes (Chỉ ROLE_ADMIN)

Các API chỉ dành cho Admin (áp dụng cho POST, PUT, DELETE, PATCH):

```
- /api/events/admin/**
- /api/events/categories/**
- /api/events/venues/**
- /api/events/organizers/**
- /api/events/**/feature
- /api/events/**/publish
- /api/events/**/cancel
- /api/events/**/postpone
- /api/events/**/complete
- /api/ticket-types/**
```

## Cách hoạt động

### 1. Request flow

```
Client Request
    ↓
API Gateway (Port 8000)
    ↓
AuthenticationFilter
    ↓
├─ Public Route? → Allow
├─ Internal Call? → Allow
├─ No Token? → 401 Unauthorized
├─ Invalid Token? → 401 Unauthorized
├─ Admin Route + No ROLE_ADMIN? → 403 Forbidden
├─ User Route + Not logged in? → 403 Forbidden
└─ Valid → Add Headers → Forward to Service
```

### 2. Headers được thêm vào request

Sau khi xác thực thành công, API Gateway sẽ thêm các headers sau vào request trước khi forward đến service:

```
X-User-Id: {userId}
X-User-Email: {userEmail}
X-User-Name: {userName}
X-User-Role: {role}
```

### 3. Internal Service Calls

Khi một service gọi service khác thông qua API Gateway, có thể bỏ qua xác thực JWT bằng cách thêm headers:

```
X-User-Id: {userId}
X-Internal-Call: true
```

## Testing với Postman

### 1. Login để lấy token

```http
POST http://localhost:8000/api/users/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "uuid",
  "role": "USER"
}
```

### 2. Sử dụng token trong request

Thêm header:
```
Authorization: Bearer {token}
```

### 3. Test Public Route (Không cần token)

```http
GET http://localhost:8000/api/events
```

### 4. Test User Route (Cần ROLE_USER)

```http
GET http://localhost:8000/api/orders/user/my-orders
Authorization: Bearer {token}
```

### 5. Test Admin Route (Cần ROLE_ADMIN)

```http
POST http://localhost:8000/api/events/admin/create
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "name": "New Event",
  ...
}
```

## Response Codes

| Code | Meaning | Khi nào xảy ra |
|------|---------|----------------|
| 200 | OK | Request thành công |
| 401 | Unauthorized | Token không có, sai format, hoặc expired |
| 403 | Forbidden | Token hợp lệ nhưng không đủ quyền |
| 404 | Not Found | Endpoint không tồn tại |

## Lỗi thường gặp

### 1. "Missing authorization header"
- **Nguyên nhân**: Không gửi header Authorization
- **Giải pháp**: Thêm header `Authorization: Bearer {token}`

### 2. "Invalid authorization header format"
- **Nguyên nhân**: Header không đúng format
- **Giải pháp**: Đảm bảo format là `Bearer {token}` (có dấu cách)

### 3. "Invalid JWT token"
- **Nguyên nhân**: Token sai, expired, hoặc signature không khớp
- **Giải pháp**: Login lại để lấy token mới

### 4. "Access denied. Admin role required."
- **Nguyên nhân**: User không có quyền ADMIN
- **Giải pháp**: Đăng nhập bằng tài khoản Admin

### 5. "Access denied. User authentication required."
- **Nguyên nhân**: Chưa đăng nhập
- **Giải pháp**: Đăng nhập trước khi truy cập

## Cấu hình

### JWT Secret

JWT secret được cấu hình trong:
- `api-gateway/src/main/resources/application.properties`
- `UserService/src/main/resources/application.properties`

**Lưu ý**: Cả hai service phải dùng cùng một secret key!

```properties
jwt.secret=[REDACTED]
```

### JWT Duration

```properties
jwt.duration=3600  # 1 hour (3600 seconds)
```

## Bảo mật

### Best Practices

1. **Không hardcode JWT secret**: Sử dụng environment variables trong production
2. **Token expiration**: Đặt thời gian hợp lý (1-24 giờ)
3. **HTTPS**: Luôn sử dụng HTTPS trong production
4. **Token refresh**: Implement refresh token mechanism
5. **Rate limiting**: Thêm rate limiting để chống DDoS

### Production Configuration

```properties
# Production - Sử dụng environment variable
jwt.secret=${JWT_SECRET}
jwt.duration=${JWT_DURATION:3600}
```

Thiết lập environment variable:
```bash
export JWT_SECRET="your-very-long-and-secure-secret-key-here"
```

## Logs

AuthenticationFilter log các sự kiện quan trọng:

```
DEBUG: Processing request: GET /api/events
DEBUG: Public route detected, allowing access: /api/events
DEBUG: User {userId} with role {role} accessing {path}
WARN: Missing authorization header for path: /api/orders
WARN: User {userId} attempted to access admin route without proper role
ERROR: Error extracting user information from token
```

## Troubleshooting

### Enable debug logs

```properties
logging.level.server.apigateway.filter=DEBUG
logging.level.server.apigateway.security=DEBUG
```

### Check token claims

Sử dụng [jwt.io](https://jwt.io) để decode và kiểm tra token claims.

### Verify JWT secret

Đảm bảo UserService và API Gateway dùng cùng secret:

```bash
# UserService
grep jwt.secret Server/UserService/src/main/resources/application.properties

# API Gateway
grep jwt.secret Server/api-gateway/src/main/resources/application.properties
```
