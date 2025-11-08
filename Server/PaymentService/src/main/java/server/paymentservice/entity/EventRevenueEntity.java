package server.paymentservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity lưu tổng doanh thu của mỗi sự kiện
 * Được cập nhật bởi OrderEventListener khi nhận OrderCompletedEvent
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "event_revenues", indexes = {
        @Index(name = "idx_revenue_event_id", columnList = "event_id", unique = true)
})
public class EventRevenueEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * ID sự kiện
     */
    @Column(name = "event_id", unique = true, nullable = false, length = 64)
    private String eventId;

    /**
     * Tổng doanh thu (tích lũy từ các đơn hàng)
     */
    @Column(name = "total_revenue", precision = 19, scale = 2, nullable = false)
    private BigDecimal totalRevenue;

    /**
     * Tổng số đơn hàng thành công
     */
    @Column(name = "total_orders", nullable = false)
    private Integer totalOrders;

    /**
     * Đơn vị tiền tệ
     */
    @Column(length = 8, nullable = false)
    private String currency;

    /**
     * Số tiền đã rút (để tracking)
     */
    @Column(name = "total_payout", precision = 19, scale = 2)
    private BigDecimal totalPayout;

    /**
     * Số tiền còn lại có thể rút
     */
    @Column(name = "available_for_payout", precision = 19, scale = 2)
    private BigDecimal availableForPayout;

    /**
     * Thời gian cập nhật lần cuối
     */
    @Column(name = "last_updated_at")
    private LocalDateTime lastUpdatedAt;

    /**
     * Thời gian tạo
     */
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        lastUpdatedAt = now;
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }
        if (totalOrders == null) {
            totalOrders = 0;
        }
        if (totalPayout == null) {
            totalPayout = BigDecimal.ZERO;
        }
        if (availableForPayout == null) {
            availableForPayout = totalRevenue;
        }
    }

    @PreUpdate
    public void preUpdate() {
        lastUpdatedAt = LocalDateTime.now();
    }
}
