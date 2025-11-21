# Hướng Dẫn Cơ Chế Khóa/Trả Vé Tự Động

## Tổng Quan

Hệ thống đã được cải tiến với cơ chế khóa/trả vé tự động đảm bảo vé không bị khóa vĩnh viễn.

### Luồng Hoạt Động

```
1. User chọn vé → OrderService tạo Order
2. OrderService gọi TicketService → Tạo Reservation (khóa vé 15 phút)
3. User thanh toán:
   ✅ Thành công → Convert Reservation thành Ticket
   ❌ Thất bại/Hết hạn → Hủy Reservation (trả lại vé)
```

## Các Thành Phần Mới

### 1. **ReservationExpirationScheduler** (TicketService)

**File:** `Server/TicketService/.../scheduler/ReservationExpirationScheduler.java`

**Chức năng:**
- Chạy mỗi 60 giây
- Tự động quét và hủy các Reservation hết hạn
- Trả lại vé cho hệ thống
- **Safety net** độc lập với OrderService

**Log:**
```
INFO: Tìm thấy 3 ReservationGroup hết hạn, bắt đầu xử lý...
INFO: Đã hủy ReservationGroup abc123 (User: user1, Event: event1)
INFO: Hoàn thành xử lý hết hạn: 3/3 ReservationGroup đã được hủy thành công
```

### 2. **OrderExpirationScheduler** (OrderService)

**File:** `Server/OrderService/.../scheduler/OrderExpirationScheduler.java`

**Chức năng:**
- Chạy mỗi 60 giây
- Tự động quét và hủy các Order hết hạn
- Gọi TicketService để hủy Reservation tương ứng
- Có cơ chế retry khi gặp lỗi

### 3. **Retry Mechanism** (OrderService)

**File:** `Server/OrderService/.../config/RetryConfig.java`

**Cấu hình:**
- Retry tối đa: 3 lần
- Delay giữa các lần: 2 giây
- Áp dụng khi hủy Reservation

**Lợi ích:**
- Xử lý lỗi tạm thời (network timeout, service busy)
- Tăng tỷ lệ thành công khi hủy Reservation
- Giảm số lượng vé bị khóa do lỗi

### 4. **Internal API Key Authentication**

**Files:**
- `Server/OrderService/.../config/InternalServiceConfig.java`
- `Server/TicketService/.../config/InternalServiceConfig.java`
- `Server/TicketService/.../config/InternalApiKeyInterceptor.java`

**Chức năng:**
- Cho phép scheduled tasks gọi API mà không cần user authentication
- Sử dụng header `X-Internal-API-Key`
- Tự động thêm vào WebClient khi không có user context

## Cấu Hình

### Application Properties

**OrderService** (`application.properties`):
```properties
# Internal API Key (phải giống với TicketService)
internal.api.key=${INTERNAL_API_KEY:INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION}

# Retry Configuration
spring.retry.max-attempts=3
spring.retry.backoff-period=2000
```

**TicketService** (`application.properties`):
```properties
# Internal API Key (phải giống với OrderService)
internal.api.key=${INTERNAL_API_KEY:INTERNAL_SERVICE_KEY_CHANGE_IN_PRODUCTION}

# Scheduler Configuration
spring.task.scheduling.enabled=true
spring.task.scheduling.pool.size=2
```

### Environment Variables (Production)

**QUAN TRỌNG:** Thay đổi API key trong production!

```bash
# Docker Compose
INTERNAL_API_KEY=your-secure-random-key-here

# Kubernetes
kubectl create secret generic internal-api-key \
  --from-literal=key=your-secure-random-key-here
```

## Monitoring & Troubleshooting

### Kiểm Tra Scheduler Hoạt Động

**TicketService Logs:**
```
DEBUG: Bắt đầu quét Reservation hết hạn...
INFO: Tìm thấy 2 ReservationGroup hết hạn, bắt đầu xử lý...
INFO: Đã hủy ReservationGroup xyz789
INFO: Hoàn thành xử lý hết hạn: 2/2 ReservationGroup đã được hủy thành công
```

**OrderService Logs:**
```
DEBUG: Bắt đầu quét các đơn hàng hết hạn...
INFO: Tìm thấy 1 đơn hàng PENDING đã hết hạn. Bắt đầu xử lý...
INFO: Đã hủy Reservation abc123 thành công (attempt 1)
```

### Các Trường Hợp Lỗi

#### 1. Lỗi 401 Unauthorized
```
WARN: Không thể hủy Reservation abc123 do thiếu auth context. 
      TicketService scheduler sẽ tự động hủy.
```
**Giải pháp:** Đây là hành vi bình thường. TicketService scheduler sẽ xử lý.

#### 2. Network Timeout
```
WARN: Retry attempt 1 failed: Connection timeout
WARN: Retry attempt 2 failed: Connection timeout
INFO: Đã hủy Reservation abc123 thành công (attempt 3)
```
**Giải pháp:** Retry mechanism đã xử lý thành công.

#### 3. Retry Hết Lần
```
ERROR: CẢNH BÁO: Không thể hủy Reservation abc123 sau 3 lần thử. 
       TicketService scheduler sẽ tự động hủy khi hết hạn.
```
**Giải pháp:** TicketService scheduler sẽ tự động hủy sau tối đa 60 giây.

### Kiểm Tra Database

**Reservation bị stuck:**
```sql
-- Tìm Reservation ACTIVE đã hết hạn
SELECT * FROM reservation_groups 
WHERE status = 'ACTIVE' 
AND expires_at < NOW();

-- Kiểm tra số lượng vé bị khóa
SELECT ticket_type_id, SUM(reserved_quantity) as total_reserved
FROM ticket_types
WHERE reserved_quantity > 0
GROUP BY ticket_type_id;
```

## Testing

### Test Scheduler

1. **Tạo Order và để hết hạn:**
```bash
# Tạo order
curl -X POST http://localhost:8084/api/orders \
  -H "Content-Type: application/json" \
  -d '{...}'

# Đợi 15 phút hoặc thay đổi expiresAt trong DB
UPDATE orders SET expires_at = NOW() - INTERVAL 1 MINUTE WHERE id = 'order_id';

# Đợi tối đa 60 giây để scheduler chạy
# Kiểm tra logs
```

2. **Kiểm tra Reservation tự động hủy:**
```sql
-- Thay đổi expiresAt của Reservation
UPDATE reservation_groups 
SET expires_at = NOW() - INTERVAL 1 MINUTE 
WHERE id = 'reservation_id';

-- Đợi 60 giây và kiểm tra status
SELECT * FROM reservation_groups WHERE id = 'reservation_id';
-- Kết quả: status = 'EXPIRED'
```

### Test Retry Mechanism

1. **Tắt TicketService tạm thời**
2. **Tạo Order và để hết hạn**
3. **Kiểm tra logs OrderService:**
```
WARN: Retry attempt 1 failed: Connection refused
WARN: Retry attempt 2 failed: Connection refused
WARN: Retry attempt 3 failed: Connection refused
ERROR: CẢNH BÁO: Không thể hủy Reservation...
```
4. **Bật lại TicketService**
5. **Đợi 60 giây để TicketService scheduler chạy**
6. **Kiểm tra Reservation đã được hủy**

## Best Practices

### 1. Monitoring
- Set up alerts cho log ERROR về Reservation
- Monitor số lượng vé bị khóa (reserved_quantity)
- Track thời gian xử lý của schedulers

### 2. Security
- **LUÔN** thay đổi `internal.api.key` trong production
- Sử dụng environment variables, không hardcode
- Rotate API key định kỳ

### 3. Performance
- Scheduler chạy mỗi 60 giây là hợp lý
- Nếu có nhiều Reservation, tăng `spring.task.scheduling.pool.size`
- Monitor database query performance

### 4. Backup Plan
- Nếu cả 2 schedulers đều fail, vé sẽ bị khóa
- Tạo admin API để manually release stuck reservations:
```java
@PostMapping("/admin/reservations/{id}/force-cancel")
public void forceCancelReservation(@PathVariable String id) {
    // Implementation
}
```

## Troubleshooting Commands

```bash
# Kiểm tra scheduler có chạy không
docker logs order-service | grep "processExpiredOrders"
docker logs ticket-service | grep "processExpiredReservations"

# Kiểm tra số lượng vé bị khóa
docker exec -it mysql mysql -u root -p
USE ticket_service;
SELECT SUM(reserved_quantity) FROM ticket_types;

# Restart services nếu cần
docker-compose restart order-service ticket-service
```

## Kết Luận

Với các cải tiến này, hệ thống giờ có:
- ✅ 2 lớp bảo vệ (OrderService + TicketService schedulers)
- ✅ Retry mechanism cho độ tin cậy cao
- ✅ Internal API key cho scheduled tasks
- ✅ Logging chi tiết để monitoring
- ✅ Vé không bao giờ bị khóa vĩnh viễn

**Thời gian tối đa vé bị khóa:** 15 phút (thời gian reservation) + 60 giây (scheduler interval) = ~16 phút
