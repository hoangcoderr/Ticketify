package com.ticketify.event.exception;

import org.springframework.http.HttpStatus;

/**
 * Base exception for resource not found errors (404 Not Found)
 */
public abstract class NotFoundException extends BaseException {
    
    protected NotFoundException(String errorCode, String message) {
        super(errorCode, message);
    }
    
    protected NotFoundException(String errorCode, String message, Throwable cause) {
        super(errorCode, message, cause);
    }
    
    public HttpStatus getHttpStatus() {
        return HttpStatus.NOT_FOUND;
    }
}