package spring.ticketservice.exception;

public class TicketTypeNotFoundException extends NotFoundException {

    public TicketTypeNotFoundException(String ticketTypeId) {
        super("TICKET_TYPE_NOT_FOUND", "Loại vé với ID '" + ticketTypeId + "' không tồn tại");
    }

    public TicketTypeNotFoundException(String message, Throwable cause) {
        super("TICKET_TYPE_NOT_FOUND", message, cause);
    }
}
