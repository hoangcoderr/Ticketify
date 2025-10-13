package spring.ticketservice.exception;


public class ReservationExpiredException extends BusinessRuleException {

    public ReservationExpiredException(String reservationId) {
        super("RESERVATION_EXPIRED", "Đặt chỗ '" + reservationId + "' đã hết hạn");
    }
}
