package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Báo hiệu người dùng không có quyền truy cập/thao tác trên đơn hàng.
 * Sẽ được map thành HTTP 403 Forbidden.
 */
@ResponseStatus(HttpStatus.FORBIDDEN)
public class OrderAccessDeniedException extends OrderServiceException {
    public OrderAccessDeniedException(String message) {
        super(message);
    }
}
