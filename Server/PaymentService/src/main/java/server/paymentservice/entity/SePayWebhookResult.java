package server.paymentservice.entity;

public enum SePayWebhookResult {
    PROCESSED, // Xử lý thành công (hoàn thành)
    PROCESSED_FAILURE, // Xử lý thành công (thất bại)
    DUPLICATE, // Đã xử lý trước đó (hoàn thành)
    IGNORED_ALREADY_FAILED, // Đã xử lý trước đó (thất bại)
    NO_PAYMENT_MATCHED,
    AMOUNT_MISMATCH,
    IGNORED_DIRECTION // Ví dụ: transferType = "out"
}
