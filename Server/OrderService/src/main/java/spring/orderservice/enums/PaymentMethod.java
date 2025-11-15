package spring.orderservice.enums;

public enum PaymentMethod {
    VNPAY,
    MOMO,
    ZALOPAY,
    BANK_TRANSFER,
    SEPAY,  // SePay payment gateway
    QR_CODE // QR code payment (có thể dùng SePay)
}