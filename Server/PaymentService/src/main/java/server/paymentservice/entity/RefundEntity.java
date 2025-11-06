package server.paymentservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity lưu thông tin hoàn tiền
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "refunds", indexes = {
        @Index(name = "idx_refund_ticket_id", columnList = "ticket_id"),
        @Index(name = "idx_refund_order_id", columnList = "order_id"),
        @Index(name = "idx_refund_customer_id", columnList = "customer_id"),
        @Index(name = "idx_refund_status", columnList = "status")
})
public class RefundEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * ID vé được hoàn
     */
    @Column(name = "ticket_id", nullable = false, length = 64)
    private String ticketId;

    /**
     * ID đơn hàng
     */
    @Column(name = "order_id", nullable = false, length = 64)
    private String orderId;

    /**
     * ID khách hàng
     */
    @Column(name = "customer_id", nullable = false, length = 64)
    private String customerId;

    /**
     * Email khách hàng
     */
    @Column(name = "customer_email", length = 128)
    private String customerEmail;

    /**
     * Tên khách hàng
     */
    @Column(name = "customer_name", length = 128)
    private String customerName;

    /**
     * Số tiền hoàn
     */
    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal amount;

    /**
     * Đơn vị tiền tệ
     */
    @Column(length = 8, nullable = false)
    private String currency;

    /**
     * Lý do hoàn tiền
     */
    @Column(columnDefinition = "TEXT")
    private String reason;

    /**
     * Trạng thái hoàn tiền
     * PENDING: Đang chờ xử lý
     * PROCESSING: Đang xử lý (đã gọi SePay API)
     * COMPLETED: Hoàn tất (nhận webhook từ SePay)
     * FAILED: Thất bại
     */
    @Enumerated(EnumType.STRING)
    @Column(length = 32, nullable = false)
    private RefundStatus status;

    /**
     * ID giao dịch hoàn tiền từ SePay (trả về khi gọi API create refund)
     */
    @Column(name = "sepay_refund_transaction_id", unique = true)
    private String sepayRefundTransactionId;

    /**
     * Status trả về từ SePay
     */
    @Column(name = "sepay_status", length = 32)
    private String sepayStatus;

    /**
     * Raw payload từ SePay (để debug)
     */
    @Column(name = "sepay_raw_payload", columnDefinition = "TEXT")
    private String sepayRawPayload;

    /**
     * Thời gian tạo yêu cầu refund
     */
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    /**
     * Thời gian cập nhật
     */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * Thời gian hoàn tất (khi nhận webhook COMPLETED từ SePay)
     */
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    /**
     * Thời gian thất bại
     */
    @Column(name = "failed_at")
    private LocalDateTime failedAt;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (status == null) {
            status = RefundStatus.PENDING;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
