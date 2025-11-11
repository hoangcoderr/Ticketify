package server.paymentservice.service;

public enum SePayWebhookResult {
    PROCESSED,
    DUPLICATE,
    NO_PAYMENT_MATCHED,
    AMOUNT_MISMATCH,
    IGNORED_ALREADY_FAILED, PROCESSED_FAILURE, IGNORED_DIRECTION
}


