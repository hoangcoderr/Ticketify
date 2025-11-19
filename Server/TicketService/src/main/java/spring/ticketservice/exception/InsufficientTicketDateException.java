package spring.ticketservice.exception;

public class InsufficientTicketDateException extends BusinessRuleException {
    public InsufficientTicketDateException(String ticketTypeId) {
        super(
                "INSUFFICIENT_TICKET_DATE",
                String.format("Hạng vé '%s' không trong thời gian bán vé hợp lệ", ticketTypeId)
        );
    }
}
