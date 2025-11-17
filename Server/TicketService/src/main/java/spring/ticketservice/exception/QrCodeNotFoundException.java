package spring.ticketservice.exception;

public class QrCodeNotFoundException extends NotFoundException {

    public QrCodeNotFoundException(String ticketId) {
        super(
                "QR_CODE_NOT_FOUND",
                String.format("Không tìm thấy QR Code hoạt động cho vé '%s'", ticketId)
        );
    }
}