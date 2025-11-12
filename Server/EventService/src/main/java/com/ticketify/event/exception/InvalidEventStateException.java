package com.ticketify.event.exception;

/**
 * Thrown when an event does not meet the required state for a workflow action.
 */
public class InvalidEventStateException extends BusinessRuleException {

    public InvalidEventStateException(String message) {
        super("INVALID_EVENT_STATE", message);
    }
}

