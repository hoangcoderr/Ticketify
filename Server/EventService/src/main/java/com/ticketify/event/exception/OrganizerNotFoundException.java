package com.ticketify.event.exception;

/**
 * Exception thrown when an organizer is not found
 */
public class OrganizerNotFoundException extends NotFoundException {
    
    public OrganizerNotFoundException(String organizerId) {
        super("ORGANIZER_NOT_FOUND", String.format("Organizer with id %s not found", organizerId));
    }
}