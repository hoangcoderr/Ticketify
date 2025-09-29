package spring.ticketservice.exception;

public class TicketAlreadyRefundedException extends RuntimeException {
    public TicketAlreadyRefundedException(String message) {
        super(message);
    }
}
