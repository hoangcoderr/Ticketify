package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentMethod;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.PaymentService;
import server.paymentservice.service.SePayClient;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final SePayClient sePayClient;
    @Override
    @Transactional
    public PaymentEntity create(PaymentCreateRequest request) {
        String orderNumberRaw = StringUtils.hasText(request.getOrderNumber()) ? request.getOrderNumber().trim() : null;
        if (!StringUtils.hasText(orderNumberRaw)) {
            orderNumberRaw = defaultOrderNumber();
        }
        String normalizedOrderNumber = sanitizeReference(orderNumberRaw);
//---------------
        SePayCreateRequest sePayRequest = SePayCreateRequest.builder()
                .amount(request.getAmount())
                .referenceCode(normalizedOrderNumber) // Gửi mã đơn hàng đã chuẩn hóa
                .description(request.getOrderInfo())
                .returnUrl(request.getReturnUrl()) // Link FE nhận lại
                .cancelUrl(request.getCancelUrl())
                .build();

        SePayCreateResponse sePayResponse = sePayClient.createPayment(sePayRequest);

        if (sePayResponse == null || !StringUtils.hasText(sePayResponse.getPaymentUrl())) {
            throw new RuntimeException("Không thể tạo link thanh toán từ SePay");
        }
//---------------
        PaymentEntity payment = PaymentEntity.builder()
                .paymentReference(generateReference())
                .orderId(request.getOrderId())
                .orderNumber(orderNumberRaw)
                .normalizedOrderNumber(normalizedOrderNumber)
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .customerPhone(request.getCustomerPhone())
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .status(PaymentStatus.PENDING)
                .orderId(request.getOrderId())
                .paymentMethod(parseMethod(request.getPaymentMethod()))
                .expiresAt(LocalDateTime.now().plusMinutes(15))

                .paymentUrl(sePayResponse.getPaymentUrl())
                .qrCodeUrl(sePayResponse.getQrCodeUrl())
                .sepayTransactionIdOut(sePayResponse.getTransactionId())

                .build();
        return paymentRepository.save(payment);
    }

    @Override
    public Optional<PaymentEntity> getById(Long id) {
        return paymentRepository.findById(id);
    }

    @Override
    public Optional<PaymentEntity> getByReference(String paymentReference) {
        return paymentRepository.findByPaymentReference(paymentReference);
    }

    @Override
    public Page<PaymentEntity> listByOrder(String orderId, Pageable pageable) {
        return paymentRepository.findByOrderId(orderId, pageable);
    }

    @Override
    @Transactional
    public PaymentEntity cancel(Long id, String reason) {
        PaymentEntity payment = paymentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel completed payment");
        }
        payment.setStatus(PaymentStatus.CANCELLED);
        payment.setCancelledAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    @Override
    @Transactional
    public int cleanupExpired() {
        // simple implementation: mark PENDING and expired as FAILED
        LocalDateTime now = LocalDateTime.now();
        return (int) paymentRepository.findAll().stream()
                .filter(p -> p.getStatus() == PaymentStatus.PENDING && p.getExpiresAt() != null && p.getExpiresAt().isBefore(now))
                .peek(p -> {
                    p.setStatus(PaymentStatus.FAILED);
                    p.setFailedAt(now);
                })
                .map(paymentRepository::save)
                .count();
    }

    private String generateReference() {
        return UUID.randomUUID().toString().replace("-", "").toUpperCase();
    }

    private PaymentMethod parseMethod(String method) {
        try {
            return PaymentMethod.valueOf(method == null ? "BANK_TRANSFER" : method);
        } catch (IllegalArgumentException ex) {
            return PaymentMethod.BANK_TRANSFER;
        }
    }

    private String sanitizeReference(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD);
        String sanitized = normalized.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
        return StringUtils.hasText(sanitized) ? sanitized : null;
    }

    private String defaultOrderNumber() {
        String reference = generateReference();
        return reference.substring(0, Math.min(12, reference.length()));
    }
}



