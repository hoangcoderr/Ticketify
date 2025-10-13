package spring.ticketservice.exception;


public class ReservationNotFoundException extends NotFoundException {

    public ReservationNotFoundException(String reservationId) {
        super("RESERVATION_NOT_FOUND", "Đặt chỗ với ID '" + reservationId + "' không tồn tại");
    }
}
