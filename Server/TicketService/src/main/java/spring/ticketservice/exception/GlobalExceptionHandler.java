package spring.ticketservice.exception;

import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<BaseResponse<Object>> handleValidationException(MethodArgumentNotValidException ex) {
        log.error("Validation error occurred", ex);

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        BaseResponse<Object> response = ResponseFactory.error("VALIDATION_ERROR",
                "Dữ liệu đầu vào không hợp lệ: " + errors.values().iterator().next());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<BaseResponse<Object>> handleValidationException(ValidationException ex) {
        log.error("Validation exception: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<BaseResponse<Object>> handleNotFoundException(NotFoundException ex) {
        log.error("Resource not found: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(TicketTypeNotFoundException.class)
    public ResponseEntity<BaseResponse<Object>> handleTicketTypeNotFoundException(TicketTypeNotFoundException ex) {
        log.error("Ticket type not found: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(TicketNotFoundException.class)
    public ResponseEntity<BaseResponse<Object>> handleTicketNotFoundException(TicketNotFoundException ex) {
        log.error("Ticket not found: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(ReservationNotFoundException.class)
    public ResponseEntity<BaseResponse<Object>> handleReservationNotFoundException(ReservationNotFoundException ex) {
        log.error("Reservation not found: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(QrCodeNotFoundException.class)
    public ResponseEntity<BaseResponse<Object>> handleQrCodeNotFoundException(QrCodeNotFoundException ex) {
        log.error("QR Code not found: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    // Handle conflict exceptions (409 Conflict)
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<BaseResponse<Object>> handleConflictException(ConflictException ex) {
        log.error("Conflict error: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    @ExceptionHandler(ReservationAlreadyConvertedException.class)
    public ResponseEntity<BaseResponse<Object>> handleReservationAlreadyConvertedException(ReservationAlreadyConvertedException ex) {
        log.error("Reservation already converted: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    // Handle business rule exceptions (422 Unprocessable Entity)
    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<BaseResponse<Object>> handleBusinessRuleException(BusinessRuleException ex) {
        log.error("Business rule violation: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(TicketTypeSaleNotActiveException.class)
    public ResponseEntity<BaseResponse<Object>> handleTicketTypeSaleNotActiveException(TicketTypeSaleNotActiveException ex) {
        log.error("Ticket type sale not active: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(InsufficientTicketQuantityException.class)
    public ResponseEntity<BaseResponse<Object>> handleInsufficientTicketQuantityException(InsufficientTicketQuantityException ex) {
        log.error("Insufficient ticket quantity: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(TicketAlreadyUsedException.class)
    public ResponseEntity<BaseResponse<Object>> handleTicketAlreadyUsedException(TicketAlreadyUsedException ex) {
        log.error("Ticket already used: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(TicketAlreadyCancelledException.class)
    public ResponseEntity<BaseResponse<Object>> handleTicketAlreadyCancelledException(TicketAlreadyCancelledException ex) {
        log.error("Ticket already cancelled: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(ReservationExpiredException.class)
    public ResponseEntity<BaseResponse<Object>> handleReservationExpiredException(ReservationExpiredException ex) {
        log.error("Reservation expired: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(InvalidQrCodeException.class)
    public ResponseEntity<BaseResponse<Object>> handleInvalidQrCodeException(InvalidQrCodeException ex) {
        log.error("Invalid QR Code: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(QrCodeExpiredException.class)
    public ResponseEntity<BaseResponse<Object>> handleQrCodeExpiredException(QrCodeExpiredException ex) {
        log.error("QR Code expired: {}", ex.getMessage());

        BaseResponse<Object> response = ResponseFactory.error(ex.getErrorCode(), ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<BaseResponse<Object>> handleGeneralException(Exception ex) {
        log.error("Unexpected error occurred", ex);

        BaseResponse<Object> response = ResponseFactory.error("INTERNAL_SERVER_ERROR",
                "Đã xảy ra lỗi không mong muốn");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
