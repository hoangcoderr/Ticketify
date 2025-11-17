package spring.ticketservice.exception;

public class TicketOwnershipException extends RuntimeException{
    public TicketOwnershipException(String message) {
        super(message);
    }
}
