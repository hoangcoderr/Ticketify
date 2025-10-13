package spring.ticketservice.exception;

import org.springframework.http.HttpStatus;

public abstract class ConflictException extends BaseException {

    protected ConflictException(String errorCode, String message) {
        super(errorCode, message);
    }

    protected ConflictException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }

    public HttpStatus getHttpStatus() {
        return HttpStatus.CONFLICT;
    }
}
