package spring.ticketservice.exception;

public class ReservationOwnershipException extends RuntimeException{
    public ReservationOwnershipException(String message) {
        super(message);
    }
}
