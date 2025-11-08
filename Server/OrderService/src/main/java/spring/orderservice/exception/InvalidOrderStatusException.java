package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Lỗi khi hành động không hợp lệ với trạng thái hiện tại của đơn hàng.
 * Ví dụ: Cố gắng hủy một đơn hàng đã HOÀN THÀNH.
 * Sẽ được map thành HTTP 400 Bad Request (hoặc 409 Conflict).
 */
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InvalidOrderStatusException extends OrderServiceException {
    public InvalidOrderStatusException(String message) {
        super(message);
    }
}
