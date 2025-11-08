package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.dto.request.SePayCreateRequest;
import server.paymentservice.dto.response.PaymentResponse;
import server.paymentservice.dto.response.SePayCreateResponse;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentMethod;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.PaymentService;
import server.paymentservice.service.SePayClient;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final SePayClient sePayClient;
    
    @Value("${payment.bank.account-number}")
    private String bankAccountNumber;
    
    @Value("${payment.bank.name}")
    private String bankName;
    
    @Value("${payment.bank.account-holder}")
    private String bankAccountHolder;
    
    @Override
    @Transactional
    public PaymentResponse create(PaymentCreateRequest request) {
        log.info("=".repeat(60));
        log.info("💳 Creating payment for order: {}", request.getOrderId());
        log.info("   - Amount: {} {}", request.getAmount(), request.getCurrency());
        log.info("=".repeat(60));
        if (request.getOrderId() == null) {
            log.error("OrderId is null!");
            throw new IllegalArgumentException("OrderId cannot be null");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            log.error("Invalid amount: {}", request.getAmount());
            throw new IllegalArgumentException("Amount must be greater than 0");
        }


        // 1. Normalize order number
        String orderNumberRaw = request.getOrderNumber();
        String normalizedOrderNumber = sanitizeReference(orderNumberRaw);

        log.info("📋 Order Number:");
        log.info("   - Raw: {}", orderNumberRaw);
        log.info("   - Normalized: {}", normalizedOrderNumber);
        if (request.getDescription() != null) {
            log.info("📄 Description: {}", request.getDescription());
            request.setDescription(normalizedOrderNumber);
        }
        // 2. Gọi SePay để tạo payment info (LOCAL - không gọi API external)
        SePayCreateRequest sePayRequest = SePayCreateRequest.builder()
                .amount(request.getAmount())
                .referenceCode(normalizedOrderNumber)
                .description(request.getDescription())
                .returnUrl(request.getReturnUrl())
                .cancelUrl(request.getCancelUrl())
                .build();

        SePayCreateResponse sePayResponse = sePayClient.createPayment(sePayRequest);

        if (sePayResponse == null || !StringUtils.hasText(sePayResponse.getQrCodeUrl())) {
            log.error("❌ Failed to create payment info from SePay");
            throw new RuntimeException("Không thể tạo thông tin thanh toán từ SePay");
        }
        
        log.info("✅ SePay payment info created:");
        log.info("   - Transaction ID: {}", sePayResponse.getTransactionId());
        log.info("   - QR Code URL: {}", sePayResponse.getQrCodeUrl());
        
        // 3. Tạo Payment Entity (lưu vào DB)
        PaymentEntity payment = PaymentEntity.builder()
                .paymentReference(orderNumberRaw)
                .orderId(request.getOrderId())
                .orderNumber(orderNumberRaw)
                .normalizedOrderNumber(normalizedOrderNumber)
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .customerPhone(request.getCustomerPhone())
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .status(PaymentStatus.PENDING)
                .paymentMethod(parseMethod(request.getPaymentMethod()))
                .expiresAt(LocalDateTime.now().plusMinutes(15))
                .paymentUrl(sePayResponse.getPaymentUrl())
                .qrCodeUrl(sePayResponse.getQrCodeUrl())
                .sepayTransactionIdOut(sePayResponse.getTransactionId())
                .build();
                
        payment = paymentRepository.save(payment);
        
        log.info("✅ Payment record saved:");
        log.info("   - Payment ID: {}", payment.getId());
        log.info("   - Payment Reference: {}", payment.getPaymentReference());
        log.info("   - Status: {}", payment.getStatus());
        log.info("=".repeat(60));
        log.info("⏳ Waiting for user to transfer money...");
        log.info("📱 User should scan QR code or transfer manually to:");
        log.info("   - Bank: {}", bankName);
        log.info("   - Account: {}", bankAccountNumber);
        log.info("   - Holder: {}", bankAccountHolder);
        log.info("   - Content: {}", normalizedOrderNumber);
        log.info("🔔 SePay will send webhook when payment detected");
        log.info("=".repeat(60));

        // 4. Trả về PaymentResponse cho frontend
        return PaymentResponse.builder()
                .id(payment.getId())
                .paymentReference(payment.getPaymentReference())
                .orderId(payment.getOrderId())
                .orderNumber(payment.getOrderNumber())
                .customerName(payment.getCustomerName())
                .customerEmail(payment.getCustomerEmail())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .status(payment.getStatus().name())
                .paymentMethod(payment.getPaymentMethod().name())
                .expiresAt(payment.getExpiresAt())
                .createdAt(payment.getCreatedAt())
                .updatedAt(payment.getUpdatedAt())
                .completedAt(payment.getCompletedAt())
                .paymentUrl(payment.getPaymentUrl())
                .qrCodeUrl(payment.getQrCodeUrl())
                .sepayTransactionId(payment.getSepayTransactionIdOut())
                .sepayReferenceCode(payment.getSepayReferenceCode())
                .build();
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



