package server.paymentservice.mapper;

import server.paymentservice.dto.response.PaymentResponse;
import server.paymentservice.entity.PaymentEntity;

public class PaymentMapper {
    private PaymentMapper() {}

    public static PaymentResponse toResponse(PaymentEntity entity) {
        if (entity == null) return null;
        return PaymentResponse.builder()
                .id(entity.getId())
                .paymentReference(entity.getPaymentReference())
                .orderId(entity.getOrderId())
                .orderNumber(entity.getOrderNumber())
                .customerName(entity.getCustomerName())
                .customerEmail(entity.getCustomerEmail())
                .amount(entity.getAmount())
                .currency(entity.getCurrency())
                .status(entity.getStatus().name())
                .paymentMethod(entity.getPaymentMethod().name())
                .expiresAt(entity.getExpiresAt())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .completedAt(entity.getCompletedAt())
                .paymentUrl(entity.getPaymentUrl())
                .qrCodeUrl(entity.getQrCodeUrl())
                .build();
    }
}



