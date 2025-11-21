package server.paymentservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity lưu thông tin yêu cầu rút tiền của người tổ chức sự kiện
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "payout_requests", indexes = {
        @Index(name = "idx_payout_event_id", columnList = "event_id"),
        @Index(name = "idx_payout_organizer_id", columnList = "organizer_id"),
        @Index(name = "idx_payout_status", columnList = "status"),
        @Index(name = "idx_payout_sepay_txn_id", columnList = "sepay_payout_transaction_id")
})
public class PayoutRequestEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Mã yêu cầu rút tiền (P_OUT_...)
     */
    @Column(name = "payout_request_id", unique = true, nullable = false, length = 64)
    private String payoutRequestId;

    /**
     * ID sự kiện
     */
    @Column(name = "event_id", nullable = false, length = 64)
    private String eventId;

    /**
     * Tên sự kiện (cache để dễ query)
     */
    @Column(name = "event_title")
    private String eventTitle;

    /**
     * ID người tổ chức
     */
    @Column(name = "organizer_id", nullable = false, length = 64)
    private String organizerId;

    /**
     * Email người tổ chức
     */
    @Column(name = "organizer_email", length = 128)
    private String organizerEmail;

    /**
     * Tên người tổ chức
     */
    @Column(name = "organizer_name", length = 128)
    private String organizerName;

    /**
     * Tổng doanh thu của sự kiện
     */
    @Column(name = "total_revenue", precision = 19, scale = 2, nullable = false)
    private BigDecimal totalRevenue;

    /**
     * Phí nền tảng (% của doanh thu)
     */
    @Column(name = "platform_fee", precision = 19, scale = 2, nullable = false)
    private BigDecimal platformFee;

    /**
     * Phần trăm phí nền tảng (vd: 0.05 = 5%)
     */
    @Column(name = "platform_fee_rate", precision = 5, scale = 4)
    private BigDecimal platformFeeRate;

    /**
     * Số tiền thực nhận (sau khi trừ phí)
     */
    @Column(name = "net_payout_amount", precision = 19, scale = 2, nullable = false)
    private BigDecimal netPayoutAmount;

    /**
     * Đơn vị tiền tệ
     */
    @Column(length = 8, nullable = false)
    private String currency;

    /**
     * Tên ngân hàng
     */
    @Column(name = "bank_name", length = 128)
    private String bankName;

    /**
     * Số tài khoản ngân hàng
     */
    @Column(name = "bank_account_number", length = 64)
    private String bankAccountNumber;

    /**
     * Tên chủ tài khoản
     */
    @Column(name = "bank_account_holder", length = 128)
    private String bankAccountHolder;

    /**
     * Thông tin ngân hàng đầy đủ (JSON)
     */
    @Column(name = "bank_account_info", columnDefinition = "TEXT")
    private String bankAccountInfo;

    /**
     * Trạng thái rút tiền
     */
    @Enumerated(EnumType.STRING)
    @Column(length = 32, nullable = false)
    private PayoutStatus status;

    /**
     * ID giao dịch rút tiền từ SePay
     */
    @Column(name = "sepay_payout_transaction_id", unique = true)
    private String sepayPayoutTransactionId;

    /**
     * Trạng thái từ SePay
     */
    @Column(name = "sepay_status", length = 32)
    private String sepayStatus;

    /**
     * Raw payload từ SePay (để debug)
     */
    @Column(name = "sepay_raw_payload", columnDefinition = "TEXT")
    private String sepayRawPayload;

    /**
     * Thời gian tạo yêu cầu
     */
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    /**
     * Thời gian cập nhật
     */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * Thời gian hoàn tất
     */
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    /**
     * Thời gian thất bại
     */
    @Column(name = "failed_at")
    private LocalDateTime failedAt;

    /**
     * Lý do thất bại (nếu có)
     */
    @Column(name = "failure_reason", columnDefinition = "TEXT")
    private String failureReason;

    /**
     * Ghi chú nội bộ cho admin khi cập nhật trạng thái
     */
    @Column(name = "admin_note", columnDefinition = "TEXT")
    private String adminNote;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (status == null) {
            status = PayoutStatus.PENDING;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
