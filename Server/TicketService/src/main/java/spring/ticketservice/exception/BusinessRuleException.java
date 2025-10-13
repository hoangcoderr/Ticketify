package spring.ticketservice.exception;

import org.springframework.http.HttpStatus;

public abstract class BusinessRuleException extends BaseException {

    protected BusinessRuleException(String errorCode, String message) {
        super(errorCode, message);
    }

    protected BusinessRuleException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }

    public HttpStatus getHttpStatus() {
        return HttpStatus.UNPROCESSABLE_ENTITY;
    }
}
