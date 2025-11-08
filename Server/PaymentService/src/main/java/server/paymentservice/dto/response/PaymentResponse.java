package server.paymentservice.dto.response;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Value
@Builder
public class PaymentResponse {
    Long id;
    String paymentReference;
    String sepayTransactionId;
    String sepayReferenceCode;
    String orderId;
    String orderNumber;
    String customerName;
    String customerEmail;
    BigDecimal amount;
    String currency;
    String status;
    String paymentMethod;
    LocalDateTime expiresAt;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    LocalDateTime completedAt;

    // --- (TRƯỜNG MỚI CHO FRONTEND) ---
    String paymentUrl;
    String qrCodeUrl;
}



