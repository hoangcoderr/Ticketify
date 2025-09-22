package com.ticketify.event.exception;

/**
 * Exception thrown when session is not found
 */
public class SessionNotFoundException extends NotFoundException {
    
    public SessionNotFoundException(String sessionId) {
        super("SESSION_NOT_FOUND", String.format("Session with id %s not found", sessionId));
    }
}