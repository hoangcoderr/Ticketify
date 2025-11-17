package spring.ticketservice.exception;

public class TicketNotFoundException extends NotFoundException {

    public TicketNotFoundException(String ticketId) {
        super("TICKET_NOT_FOUND", "Vé với ID '" + ticketId + "' không tồn tại");
    }

    public TicketNotFoundException(String message, Throwable cause) {
        super("TICKET_NOT_FOUND", message, cause);
    }
}
