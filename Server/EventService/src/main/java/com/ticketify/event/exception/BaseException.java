package com.ticketify.event.exception;

/**
 * Base exception class for all custom exceptions in the Event Service
 */
public abstract class BaseException extends RuntimeException {
    
    private final String errorCode;
    
    protected BaseException(String errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
    }
    
    protected BaseException(String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
    }
    
    public String getErrorCode() {
        return errorCode;
    }
}