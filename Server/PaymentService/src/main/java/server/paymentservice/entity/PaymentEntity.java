package server.paymentservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "payments")
public class PaymentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String paymentReference;

    @Column(length = 64)
    private String orderId;

    @Column(length = 64)
    private String orderNumber;

    @Column(length = 64)
    private String normalizedOrderNumber;

    @Column
    private String customerId;

    @Column(length = 128)
    private String customerName;

    @Column(length = 128)
    private String customerEmail;

    @Column(length = 32)
    private String customerPhone;

    @Column(precision = 19, scale = 2, nullable = false)
    private BigDecimal amount;

    @Column(length = 8, nullable = false)
    private String currency;

    @Enumerated(EnumType.STRING)
    @Column(length = 32, nullable = false)
    private PaymentStatus status;

    @Enumerated(EnumType.STRING)
    @Column(length = 32, nullable = false)
    private PaymentMethod paymentMethod;

    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;
    private LocalDateTime failedAt;
    private LocalDateTime cancelledAt;

    @Column(unique = true)
    private String sepayTransactionId;

    @Column(length = 64)
    private String sepayReferenceCode;

    @Column(length = 64)
    private String sepayCode;

    @Column(length = 64)
    private String sepayGateway;

    @Column(length = 16)
    private String sepayTransferType;

    @Column(precision = 19, scale = 2)
    private BigDecimal sepayTransferAmount;

    @Column(length = 64)
    private String sepayAccountNumber;

    @Column(length = 64)
    private String sepaySubAccount;

    @Column(precision = 19, scale = 2)
    private BigDecimal sepayAccumulated;

    @Column(length = 16)
    private String sepayStatus;

    @Column(columnDefinition = "TEXT")
    private String sepayContent;

    @Column(columnDefinition = "TEXT")
    private String sepayDescription;

    private LocalDateTime sepayTransactionDate;

    @Column(columnDefinition = "TEXT")
    private String sepayRawPayload;

    // Huy tạo thêm nha
    @Column(name = "payment_url")
    private String paymentUrl; // Link thanh toán cho Frontend

    @Column(name = "qr_code_url")
    private String qrCodeUrl; // Link QR cho Frontend

    // ID giao dịch do SePay cung cấp (khi tạo)
    @Column(name = "sepay_transaction_id_out")
    private String sepayTransactionIdOut;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (status == null) {
            status = PaymentStatus.PENDING;
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}


