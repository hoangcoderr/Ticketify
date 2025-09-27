package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import server.paymentservice.dto.request.SePayWebhookRequest;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.SePayWebhookService;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;

@Service
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookServiceImpl implements SePayWebhookService {

    private final PaymentRepository paymentRepository;

    @Override
    public void handleWebhook(SePayWebhookRequest request, String rawPayload) {
        log.info("Received SePay webhook: id={}, referenceCode={}, amount={}",
                request.getId(), request.getReferenceCode(), request.getTransferAmount());

        BigDecimal amount = request.getTransferAmount();

        Optional<PaymentEntity> paymentOpt = resolvePayment(request, amount);
        if (paymentOpt.isEmpty()) {
            log.warn("No payment matched webhook (id={}, referenceCode={}, code={})",
                    request.getId(), request.getReferenceCode(), request.getCode());
            return;
        }

        PaymentEntity payment = paymentOpt.get();

        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            log.info("Payment {} already completed, ignoring duplicate webhook", payment.getPaymentReference());
            return;
        }

        if (amount != null && payment.getAmount() != null && amount.compareTo(payment.getAmount()) != 0) {
            log.warn("Amount mismatch for payment {}: expected {}, got {}", payment.getPaymentReference(),
                    payment.getAmount(), amount);
            return;
        }

        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setSepayTransactionId(request.getId());
        payment.setSepayReferenceCode(resolveReferenceCode(request, payment));
        payment.setSepayTransferAmount(amount);
        payment.setSepayGateway(request.getGateway());
        payment.setSepayTransferType(request.getTransferType());
        payment.setSepayCode(request.getCode());
        payment.setSepayAccountNumber(request.getAccountNumber());
        payment.setSepaySubAccount(request.getSubAccount());
        payment.setSepayAccumulated(request.getAccumulated());
        payment.setSepayStatus(resolveStatus(request.getTransferType()));
        payment.setSepayContent(request.getContent());
        payment.setSepayDescription(request.getDescription());
        payment.setSepayRawPayload(rawPayload);
        payment.setSepayTransactionDate(parseDate(request.getTransactionDate()));
        payment.setCompletedAt(LocalDateTime.now());
        paymentRepository.save(payment);
        log.info("Payment {} marked as COMPLETED",
                payment.getPaymentReference());
    }

    private Optional<PaymentEntity> resolvePayment(SePayWebhookRequest request, BigDecimal amount) {
        AtomicReference<Optional<PaymentEntity>> result = new AtomicReference<>(Optional.empty());

        if (request.getId() != null) {
            Optional<PaymentEntity> byId = paymentRepository.findBySepayTransactionId(request.getId());
            if (byId.isPresent()) {
                return byId;
            }
        }

        if (StringUtils.hasText(request.getReferenceCode())) {
            Optional<PaymentEntity> byReference = paymentRepository.findBySepayReferenceCode(request.getReferenceCode());
            if (byReference.isPresent()) {
                return byReference;
            }
            Optional<PaymentEntity> byPaymentReference = paymentRepository.findByPaymentReference(request.getReferenceCode());
            if (byPaymentReference.isPresent()) {
                return byPaymentReference;
            }
        }

        if (StringUtils.hasText(request.getCode())) {
            Optional<PaymentEntity> byPaymentReference = paymentRepository.findByPaymentReference(request.getCode());
            if (byPaymentReference.isPresent()) {
                return byPaymentReference;
            }
        }

        if (StringUtils.hasText(request.getContent())) {
            Optional<PaymentEntity> byContent = paymentRepository.findAll().stream()
                    .filter(p -> p.getOrderNumber() != null && request.getContent().contains(p.getOrderNumber()))
                    .filter(p -> amount == null || p.getAmount() == null || amount.compareTo(p.getAmount()) == 0)
                    .findFirst();
            if (byContent.isPresent()) {
                return byContent;
            }
        }

        return result.get();
    }

    private String resolveReferenceCode(SePayWebhookRequest request, PaymentEntity payment) {
        if (StringUtils.hasText(request.getReferenceCode())) {
            return request.getReferenceCode();
        }
        if (StringUtils.hasText(request.getCode())) {
            return request.getCode();
        }
        return payment.getPaymentReference();
    }

    private String resolveStatus(String transferType) {
        if (!StringUtils.hasText(transferType)) {
            return "UNKNOWN";
        }
        return "in".equalsIgnoreCase(transferType) ? "PAID" : transferType.toUpperCase();
    }

    private LocalDateTime parseDate(String value) {
        if (value == null) {
            return null;
        }
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            return LocalDateTime.parse(value, formatter);
        } catch (Exception ex) {
            log.warn("Cannot parse transactionDate '{}': {}", value, ex.getMessage());
            return null;
        }
    }
}


