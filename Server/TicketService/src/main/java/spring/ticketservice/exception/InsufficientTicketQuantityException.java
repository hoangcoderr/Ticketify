package spring.ticketservice.exception;

public class InsufficientTicketQuantityException extends BusinessRuleException {

    public InsufficientTicketQuantityException(String ticketTypeId, int requestedQuantity) {
        super(
                "INSUFFICIENT_TICKET_QUANTITY",
                String.format("Không đủ vé khả dụng cho hạng vé '%s' (yêu cầu %d vé)", ticketTypeId, requestedQuantity)
        );
    }
}