package com.ticketify.event.exception;

/**
 * Exception thrown when session time is invalid (end time before start time)
 */
public class InvalidSessionTimeException extends BusinessRuleException {
    
    public InvalidSessionTimeException() {
        super("INVALID_SESSION_TIME", "Session end time must be after start time");
    }
    
    public InvalidSessionTimeException(String details) {
        super("INVALID_SESSION_TIME", String.format("Session end time must be after start time: %s", details));
    }
}