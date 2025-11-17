package spring.ticketservice.exception;

public class TicketAlreadyCancelledException extends BusinessRuleException {

    public TicketAlreadyCancelledException(String ticketId) {
        super("TICKET_ALREADY_CANCELLED", "Vé '" + ticketId + "' đã bị hủy");
    }
}
