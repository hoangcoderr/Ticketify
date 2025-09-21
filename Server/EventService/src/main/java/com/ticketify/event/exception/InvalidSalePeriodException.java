package com.ticketify.event.exception;

/**
 * Exception thrown when sale period is invalid
 */
public class InvalidSalePeriodException extends BusinessRuleException {
    
    public InvalidSalePeriodException() {
        super("INVALID_SALE_PERIOD", "Sale end time must be after sale start time and before session start time");
    }
    
    public InvalidSalePeriodException(String details) {
        super("INVALID_SALE_PERIOD", String.format("Sale end time must be after sale start time and before session start time: %s", details));
    }
}