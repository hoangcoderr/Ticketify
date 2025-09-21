package com.ticketify.event.exception;

/**
 * Exception thrown when session times conflict with existing sessions
 */
public class SessionTimeConflictException extends ConflictException {
    
    public SessionTimeConflictException() {
        super("SESSION_TIME_CONFLICT", "Session time conflicts with existing session");
    }
    
    public SessionTimeConflictException(String sessionInfo) {
        super("SESSION_TIME_CONFLICT", String.format("Session time conflicts with existing session: %s", sessionInfo));
    }
}