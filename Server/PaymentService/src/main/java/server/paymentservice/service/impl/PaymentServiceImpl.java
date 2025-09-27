package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentMethod;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.PaymentService;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;

    @Override
    @Transactional
    public PaymentEntity create(PaymentCreateRequest request) {
        PaymentEntity payment = PaymentEntity.builder()
                .paymentReference(generateReference())
                .orderId(request.getOrderId())
                .orderNumber(request.getOrderNumber())
                .customerName(request.getCustomerName())
                .customerEmail(request.getCustomerEmail())
                .customerPhone(request.getCustomerPhone())
                .amount(request.getAmount())
                .currency(request.getCurrency())
                .status(PaymentStatus.PENDING)
                .paymentMethod(parseMethod(request.getPaymentMethod()))
                .expiresAt(LocalDateTime.now().plusMinutes(15))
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
        return UUID.randomUUID().toString().replace("-", "");
    }

    private PaymentMethod parseMethod(String method) {
        try {
            return PaymentMethod.valueOf(method == null ? "BANK_TRANSFER" : method);
        } catch (IllegalArgumentException ex) {
            return PaymentMethod.BANK_TRANSFER;
        }
    }
}



