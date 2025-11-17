package com.ticketify.event.exception;

/**
 * Exception thrown when an event is not found
 */
public class EventNotFoundException extends NotFoundException {
    
    public EventNotFoundException(String eventId) {
        super("EVENT_NOT_FOUND", String.format("Event with id %s not found", eventId));
    }
}