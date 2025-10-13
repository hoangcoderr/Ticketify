package spring.ticketservice.exception;

public class InvalidQrCodeException extends ValidationException {

    public InvalidQrCodeException(String qrCodeData) {
        super("INVALID_QR_CODE", "QR Code không hợp lệ hoặc đã bị thay đổi");
    }
}
