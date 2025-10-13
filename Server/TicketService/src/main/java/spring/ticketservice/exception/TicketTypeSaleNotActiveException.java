package spring.ticketservice.exception;

public class TicketTypeSaleNotActiveException extends BusinessRuleException {

    public TicketTypeSaleNotActiveException(String ticketTypeId) {
        super("TICKET_TYPE_SALE_NOT_ACTIVE", "Loại vé '" + ticketTypeId + "' hiện không trong thời gian bán");
    }
}
