package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Lỗi khi có xung đột dữ liệu, thường là do Optimistic Locking.
 * Ví dụ: Hai tiến trình cùng cập nhật 1 đơn hàng.
 * Sẽ được map thành HTTP 409 Conflict.
 */
@ResponseStatus(HttpStatus.CONFLICT)
public class OrderConflictException extends OrderServiceException {
    public OrderConflictException(String message) {
        super(message);
    }
}
