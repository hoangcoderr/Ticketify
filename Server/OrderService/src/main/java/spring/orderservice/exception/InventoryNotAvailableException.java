package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Lỗi khi tạo đơn hàng nhưng số lượng vé không đủ/đã hết.
 * Đây là lỗi từ phía TicketService báo về.
 * Sẽ được map thành HTTP 400 Bad Request.
 */
@ResponseStatus(HttpStatus.BAD_REQUEST)
public class InventoryNotAvailableException extends OrderServiceException {
    public InventoryNotAvailableException(String message) {
        super(message);
    }
}
