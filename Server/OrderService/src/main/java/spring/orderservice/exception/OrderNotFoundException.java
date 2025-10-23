package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class OrderNotFoundException extends OrderServiceException {
    public OrderNotFoundException(String orderId) {
        super("Không tìm thấy đơn hàng với ID: " + orderId);
    }
}
