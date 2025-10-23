package spring.orderservice.exception;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.dao.OptimisticLockingFailureException;

/**
 * DTO trả về lỗi chuẩn hóa
 */
record ErrorResponse(String message) {}

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    // 1. Lỗi validation (DTO không hợp lệ) - 400
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Object> handleValidationExceptions(MethodArgumentNotValidException ex) {
        String firstError = ex.getBindingResult().getFieldErrors().stream()
                .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
                .findFirst()
                .orElse("Yêu cầu không hợp lệ");

        log.warn("Validation failed: {}", firstError);
        return new ResponseEntity<>(new ErrorResponse(firstError), HttpStatus.BAD_REQUEST);
    }

    // 2. Lỗi không tìm thấy (404)
    @ExceptionHandler(OrderNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleOrderNotFound(OrderNotFoundException ex) {
        log.info(ex.getMessage());
        return new ResponseEntity<>(new ErrorResponse(ex.getMessage()), HttpStatus.NOT_FOUND);
    }

    // 3. Lỗi không có quyền (403)
    @ExceptionHandler(OrderAccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(OrderAccessDeniedException ex) {
        log.warn("Access denied: {}", ex.getMessage());
        return new ResponseEntity<>(new ErrorResponse(ex.getMessage()), HttpStatus.FORBIDDEN);
    }

    // 4. Lỗi nghiệp vụ (VD: hết vé, sai trạng thái) - 400
    @ExceptionHandler({InvalidOrderStatusException.class, InventoryNotAvailableException.class})
    public ResponseEntity<ErrorResponse> handleBadRequestBusinessExceptions(OrderServiceException ex) {
        log.info("Business rule violation: {}", ex.getMessage());
        return new ResponseEntity<>(new ErrorResponse(ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    // 5. Lỗi xung đột (Optimistic Lock) - 409
    @ExceptionHandler({OrderConflictException.class, OptimisticLockingFailureException.class})
    public ResponseEntity<ErrorResponse> handleConflict(RuntimeException ex) {
        log.warn("Conflict detected: {}", ex.getMessage());
        return new ResponseEntity<>(
                new ErrorResponse("Dữ liệu đã bị thay đổi bởi một thao tác khác. Vui lòng thử lại."),
                HttpStatus.CONFLICT
        );
    }

    // 6. Lỗi tích hợp (Gọi service khác) - 500
    @ExceptionHandler(IntegrationException.class)
    public ResponseEntity<ErrorResponse> handleIntegrationError(IntegrationException ex) {
        log.error("Integration Failure: {}", ex.getMessage(), ex);
        return new ResponseEntity<>(
                new ErrorResponse("Hệ thống đang bận. Vui lòng thử lại sau ít phút."),
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }

    // 7. Tất cả các lỗi còn lại - 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        log.error("Unhandled exception occurred: {}", ex.getMessage(), ex);
        return new ResponseEntity<>(
                new ErrorResponse("Đã xảy ra lỗi hệ thống. Vui lòng liên hệ hỗ trợ."),
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
}
