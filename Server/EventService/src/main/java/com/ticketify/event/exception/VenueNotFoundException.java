package com.ticketify.event.exception;

/**
 * Exception thrown when a venue is not found
 */
public class VenueNotFoundException extends NotFoundException {
    
    public VenueNotFoundException(String venueId) {
        super("VENUE_NOT_FOUND", String.format("Venue with id %s not found", venueId));
    }
}