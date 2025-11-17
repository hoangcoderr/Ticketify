package spring.ticketservice.exception;

public class ReservationAlreadyConvertedException extends ConflictException {

    public ReservationAlreadyConvertedException(String reservationId) {
        super("RESERVATION_ALREADY_CONVERTED", "Đặt chỗ '" + reservationId + "' đã được chuyển đổi thành vé");
    }
}
