package server.paymentservice.entity;

/**
 * Trạng thái yêu cầu rút tiền
 */
public enum PayoutStatus {
    /**
     * Đang chờ xử lý
     */
    PENDING,

    /**
     * Đang xử lý (đã gọi SePay API createPayout)
     */
    PROCESSING,

    /**
     * Hoàn tất (nhận webhook từ SePay với status=COMPLETED)
     */
    COMPLETED,

    /**
     * Thất bại
     */
    FAILED,

    /**
     * Đã hủy
     */
    CANCELLED
}
