package spring.ticketservice.exception;


public class TicketAlreadyUsedException extends BusinessRuleException {

    public TicketAlreadyUsedException(String ticketId) {
        super("TICKET_ALREADY_USED", "Vé '" + ticketId + "' đã được sử dụng");
    }
}
