package spring.orderservice.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.CreationTimestamp;

import spring.orderservice.enums.RefundStatus;

@Entity
@Table(
        name = "order_refunds",
        indexes = {
                @Index(name = "idx_order_id", columnList = "order_id"),
                @Index(name = "idx_refund_number", columnList = "refund_number"),
                @Index(name = "idx_status", columnList = "status")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class OrderRefundEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    // Không dùng FK
    @Column(name = "order_id", nullable = false, length = 255)
    private String orderId;

    @Column(name = "refund_number", nullable = false, unique = true, length = 50)
    private String refundNumber;

    @Column(name = "refund_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal refundAmount;

    @Column(name = "refund_reason", length = 255)
    private String refundReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private RefundStatus status = RefundStatus.PENDING;

    @CreationTimestamp
    @Column(name = "requested_at", updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "processed_at")
    private LocalDateTime processedAt;
}