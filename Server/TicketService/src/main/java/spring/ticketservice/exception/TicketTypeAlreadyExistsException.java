package spring.ticketservice.exception;

public class TicketTypeAlreadyExistsException extends ConflictException {

    public TicketTypeAlreadyExistsException(String eventId, String sessionId, String ticketName) {
        super(
                "TICKET_TYPE_ALREADY_EXISTS",
                String.format("Hạng vé '%s' đã tồn tại cho sự kiện '%s' - phiên '%s'", ticketName, eventId, sessionId)
        );
    }
}