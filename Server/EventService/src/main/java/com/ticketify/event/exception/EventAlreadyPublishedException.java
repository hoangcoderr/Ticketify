package com.ticketify.event.exception;

/**
 * Exception thrown when trying to modify an already published event
 */
public class EventAlreadyPublishedException extends ConflictException {
    
    public EventAlreadyPublishedException() {
        super("EVENT_ALREADY_PUBLISHED", "Event is already published and cannot be modified");
    }
    
    public EventAlreadyPublishedException(String eventId) {
        super("EVENT_ALREADY_PUBLISHED", String.format("Event %s is already published and cannot be modified", eventId));
    }
}