package spring.orderservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * Lỗi chung khi tích hợp/gọi sang một microservice khác thất bại.
 * Ví dụ: TicketService bị sập, hoặc trả về lỗi 500.
 * Sẽ được map thành HTTP 500 Internal Server Error.
 */
@ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
public class IntegrationException extends RuntimeException {
    public IntegrationException(String serviceName, String message) {
        super("Lỗi khi giao tiếp với " + serviceName + ": " + message);
    }
}
