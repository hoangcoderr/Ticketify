# Hướng Dẫn Cấu Hình Internal API Key

## Vấn Đề

Scheduled tasks trong OrderService cần gọi TicketService để hủy Reservation, nhưng bị lỗi 401 Unauthorized vì không có user authentication context.

## Giải Pháp

Sử dụng Internal API Key để cho phép service-to-service calls mà không cần user authentication.

## Cấu Hình

### 1. Set Environment Variable

**Development (Local):**

Windows:
```cmd
set INTERNAL_API_KEY=INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION
```

Linux/Mac:
```bash
export INTERNAL_API_KEY=INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION
```

**Production:**

Sử dụng secret management system (Kubernetes Secrets, AWS Secrets Manager, etc.)

```bash
# Kubernetes
kubectl create secret generic internal-api-key \
  --from-literal=INTERNAL_API_KEY=your-secure-random-key-here

# Docker Compose
# Thêm vào docker-compose.yml
environment:
  - INTERNAL_API_KEY=your-secure-random-key-here
```

### 2. Restart Services

Sau khi set environment variable, restart các services:

```bash
# Nếu chạy trực tiếp
# Restart OrderService, TicketService, và API Gateway

# Nếu dùng Docker
docker-compose restart order-service ticket-service api-gateway
```

## Kiểm Tra

### 1. Check Environment Variable

**OrderService:**
```bash
# Windows
echo %INTERNAL_API_KEY%

# Linux/Mac
echo $INTERNAL_API_KEY
```

### 2. Check Logs

**OrderService logs khi scheduler chạy:**
```
DEBUG: Adding Internal API Key for scheduled task: INTERNAL_SE...
INFO: Gọi TicketService: cancelReservation cho group: xxx
```

**API Gateway logs:**
```
DEBUG: Checking internal API key for path: /api/reservations/xxx/cancel
DEBUG: Received key prefix: INTERNAL_SE...
DEBUG: Expected key prefix: INTERNAL_SE...
INFO: Internal API key validated, allowing access for scheduled task to: /api/reservations/xxx/cancel
```

**TicketService logs:**
```
INFO: Đã hủy Reservation xxx thành công
```

### 3. Test Manually

Tạo một request với Internal API Key:

```bash
curl -X POST http://localhost:8000/api/reservations/{groupId}/cancel \
  -H "X-Internal-API-Key: INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION" \
  -H "Content-Type: application/json" \
  -d '{"reason": "Test manual cancel"}'
```

Kết quả mong đợi: Status 200 OK

## Troubleshooting

### Lỗi 401 vẫn xảy ra

**Nguyên nhân có thể:**

1. **Environment variable chưa được set:**
   - Check bằng `echo $INTERNAL_API_KEY`
   - Restart service sau khi set

2. **API Key không khớp giữa các services:**
   - OrderService: Check `application.properties` → `internal.api.key`
   - API Gateway: Check environment variable `INTERNAL_API_KEY`
   - Phải giống nhau!

3. **Service chưa được restart:**
   - Restart tất cả services sau khi thay đổi config

### Check API Key đang được sử dụng

**OrderService:**
```java
// Thêm log tạm thời trong InternalServiceConfig
@PostConstruct
public void logApiKey() {
    String keyPrefix = internalApiKey != null && internalApiKey.length() > 10 
            ? internalApiKey.substring(0, 10) + "..." 
            : internalApiKey;
    log.info("Internal API Key loaded: {}", keyPrefix);
}
```

**API Gateway:**
```java
// Thêm log tạm thời trong AuthenticationFilter
log.info("Expected Internal API Key: {}", 
    expectedKey.substring(0, Math.min(10, expectedKey.length())) + "...");
```

### Logs không hiển thị

Set log level thành DEBUG:

**application.properties:**
```properties
logging.level.spring.orderservice=DEBUG
logging.level.server.apigateway=DEBUG
logging.level.spring.ticketservice=DEBUG
```

## Security Best Practices

### 1. Thay Đổi API Key trong Production

**KHÔNG BAO GIỜ** sử dụng default key trong production!

Generate secure random key:
```bash
# Linux/Mac
openssl rand -base64 32

# Python
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 2. Rotate API Key Định Kỳ

- Rotate mỗi 90 ngày
- Update tất cả services cùng lúc
- Test trước khi deploy production

### 3. Không Log Full API Key

Chỉ log prefix để debug:
```java
String keyPrefix = apiKey.substring(0, 10) + "...";
log.debug("API Key: {}", keyPrefix);
```

### 4. Sử dụng Secret Management

**Kubernetes:**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: internal-api-key
type: Opaque
data:
  key: <base64-encoded-key>
```

**AWS Secrets Manager:**
```bash
aws secretsmanager create-secret \
  --name internal-api-key \
  --secret-string "your-secure-key"
```

## Kết Luận

Sau khi cấu hình đúng:
- ✅ Scheduled tasks có thể gọi API mà không cần user authentication
- ✅ API Gateway validate Internal API Key
- ✅ Vé được trả lại tự động khi Order/Reservation hết hạn
- ✅ Hệ thống hoạt động ổn định

**Quan trọng:** Luôn thay đổi API key trong production và không commit vào git!
