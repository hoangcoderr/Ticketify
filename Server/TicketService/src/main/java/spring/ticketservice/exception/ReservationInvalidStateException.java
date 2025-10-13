package spring.ticketservice.exception;

import spring.ticketservice.contanst.ReservationGroupStatus;

public class ReservationInvalidStateException extends BusinessRuleException {

    public ReservationInvalidStateException(String reservationGroupId, ReservationGroupStatus status) {
        super(
                "RESERVATION_INVALID_STATE",
                String.format("Đặt chỗ '%s' đang ở trạng thái không hợp lệ: %s", reservationGroupId, status)
        );
    }
}