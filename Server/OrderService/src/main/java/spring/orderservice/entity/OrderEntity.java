package spring.orderservice.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

import jakarta.persistence.*;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import spring.orderservice.enums.OrderStatus;
import spring.orderservice.enums.PaymentMethod;

@Entity
@Table(
        name = "orders",
        indexes = {
                @Index(name = "idx_customer_email", columnList = "customer_email"),
                @Index(name = "idx_event_id", columnList = "event_id"),
                @Index(name = "idx_session_id", columnList = "session_id"),
                @Index(name = "idx_status", columnList = "status"),
                @Index(name = "idx_created_at", columnList = "created_at"),
                @Index(name = "idx_event_date", columnList = "event_date")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "order_number", unique = true, nullable = false, length = 64)
    private String orderNumber;

    // Customer
    @Column(name = "customer_user_id", length = 255)
    private String customerUserId;

    @Column(name = "customer_email", nullable = false, length = 255)
    private String customerEmail;

    @Column(name = "customer_phone", length = 20)
    private String customerPhone;

    @Column(name = "customer_name", nullable = false, length = 255)
    private String customerName;

    // Event + session
    @Column(name = "event_id", nullable = false, length = 255)
    private String eventId;

    @Column(name = "event_title", nullable = false, length = 255)
    private String eventTitle;

    @Column(name = "event_date", nullable = false)
    private LocalDateTime eventDate;

    @Column(name = "session_id", length = 255)
    private String sessionId;

    @Column(name = "reservation_group_id", length = 255)
    private String reservationGroupId;

    // Pricing
    @Column(name = "subtotal", nullable = false, precision = 15, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "discount_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal discountAmount;

    @Column(name = "total_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "currency", nullable = false, length = 3)
    private String currency = "VND";

    // Status
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private OrderStatus status = OrderStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", length = 32)
    private PaymentMethod paymentMethod;

    @Column(name = "expires_at", columnDefinition = "TIMESTAMP(6)")
    private LocalDateTime expiresAt;

    @Column(name = "paid_at", columnDefinition = "TIMESTAMP(6)")
    private LocalDateTime paidAt;

    // Optimistic locking
    @Version
    @Column(name = "version", nullable = false)
    private Integer version = 0;

    // Audit
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now();
        }
        if (status == null) {
            status = OrderStatus.PENDING;
        }
        if (version == null) {
            version = 0;
        }
        if (orderNumber == null) {
            orderNumber = generateOrderNumber();
        }
    }

    private String generateOrderNumber() {
        // Format: ORDYYYYMMDDHHMMSSUUID_SHORT
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));
        String shortUuid = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "ORD" + timestamp + shortUuid;
    }
}