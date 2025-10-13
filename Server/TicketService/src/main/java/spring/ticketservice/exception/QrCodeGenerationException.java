package spring.ticketservice.exception;

public class QrCodeGenerationException extends BusinessRuleException {

    public QrCodeGenerationException() {
        super(
                "QR_CODE_GENERATION_FAILED",
                "Không thể tạo mã QR cho vé ở thời điểm hiện tại."
        );
    }
}