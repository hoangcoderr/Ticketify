package com.ticketify.event.exception;

import org.springframework.http.HttpStatus;

/**
 * Base exception for validation errors (400 Bad Request)
 */
public abstract class ValidationException extends BaseException {
    
    protected ValidationException(String errorCode, String message) {
        super(errorCode, message);
    }
    
    protected ValidationException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }
    
    public HttpStatus getHttpStatus() {
        return HttpStatus.BAD_REQUEST;
    }
}