package com.ticketify.event.exception;

/**
 * Exception thrown when an event image is not found
 */
public class EventImageNotFoundException extends NotFoundException {
    
    public EventImageNotFoundException(String imageId) {
        super("EVENT_IMAGE_NOT_FOUND", String.format("Event image with id %s not found", imageId));
    }
}