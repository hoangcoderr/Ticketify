package spring.ticketservice.exception;

public class QrCodeExpiredException extends BusinessRuleException {

    public QrCodeExpiredException(String ticketId) {
        super("QR_CODE_EXPIRED", "QR Code cho vé '" + ticketId + "' đã hết hạn");
    }
}
