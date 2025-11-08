package server.paymentservice.entity;

/**
 * Trạng thái hoàn tiền
 */
public enum RefundStatus {
    /**
     * Đang chờ xử lý
     */
    PENDING,

    /**
     * Đang xử lý (đã gọi SePay API create refund)
     */
    PROCESSING,

    /**
     * Hoàn tất (nhận webhook từ SePay với status=COMPLETED)
     */
    COMPLETED,

    /**
     * Thất bại
     */
    FAILED
}
