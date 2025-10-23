package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.StringUtils;
import server.commonevents.events.evencommon.PaymentSucceededEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.SePayWebhookRequest;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.PaymentStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.service.SePayWebhookResult;
import server.paymentservice.service.SePayWebhookService;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class SePayWebhookServiceImpl implements SePayWebhookService {

    private final PaymentRepository paymentRepository;
    private final RabbitTemplate rabbitTemplate;


    private static final String PAYMENT_SUCCEEDED_ROUTING_KEY = "payment.succeeded";
    private static final String PAYMENT_FAILED_ROUTING_KEY = "payment.failed";
    @Override
    @Transactional
    public SePayWebhookResult handleWebhook(SePayWebhookRequest request, String rawPayload) {
        log.info("Received SePay webhook: id={}, referenceCode={}, amount={}, transferType={}",
                request.getId(), request.getReferenceCode(), request.getTransferAmount(), request.getTransferType());

        if (!isIncomingTransfer(request.getTransferType())) {
            log.warn("Ignoring webhook with transferType={} (expected 'in')", request.getTransferType());
            return SePayWebhookResult.IGNORED_DIRECTION;
        }

        BigDecimal amount = request.getTransferAmount();

        Optional<PaymentEntity> paymentOpt = resolvePayment(request, amount);
        if (paymentOpt.isEmpty()) {
            log.warn("No payment matched webhook (id={}, referenceCode={}, code={})",
                    request.getId(), request.getReferenceCode(), request.getCode());
            return SePayWebhookResult.NO_PAYMENT_MATCHED;
        }

        PaymentEntity payment = paymentOpt.get();

        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            log.info("Payment {} already completed, ignoring duplicate webhook", payment.getPaymentReference());
            if (payment.getSepayRawPayload() == null) {
                payment.setSepayRawPayload(rawPayload);
                paymentRepository.save(payment);
            }
            return SePayWebhookResult.DUPLICATE;
        }

        if (amount != null && payment.getAmount() != null && amount.compareTo(payment.getAmount()) != 0) {
            log.warn("Amount mismatch for payment {}: expected {}, got {}", payment.getPaymentReference(),
                    payment.getAmount(), amount);
            return SePayWebhookResult.AMOUNT_MISMATCH;
        }

        updatePaymentWithWebhook(payment, request, rawPayload, amount);
        log.info("Payment {} marked as COMPLETED",
                payment.getPaymentReference());

        PaymentSucceededEvent event = PaymentSucceededEvent.builder()
                .orderId(payment.getOrderId())
                .paymentMethod(String.valueOf(payment.getPaymentMethod()))
                .transactionId(String.valueOf(payment.getSepayTransactionId())) // ID giao dịch SePay
                .amountPaid(payment.getSepayTransferAmount()) // Số tiền thực nhận
                .paidAt(payment.getCompletedAt().toInstant(ZoneOffset.UTC)) // Thời điểm hoàn thành
                .build();

        publishEventAfterCommit(PAYMENT_SUCCEEDED_ROUTING_KEY, event);
        return SePayWebhookResult.PROCESSED;
    }

    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    String exchange = RabbitMQConfig.PAYMENT_EXCHANGE_NAME;
                    log.info("Transaction commited. Publishing event [{}] to exchange [{}]: {}",
                            routingKey, exchange, event);
                    rabbitTemplate.convertAndSend(exchange, routingKey, event);
                } catch (Exception e) {
                    log.error("LỖI: Không thể gửi sự kiện {} sau khi commit: {}",
                            routingKey, e.getMessage());
                }
            }
        });
    }

    private Optional<PaymentEntity> resolvePayment(SePayWebhookRequest request, BigDecimal amount) {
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
            Optional<PaymentEntity> byOrderNumber = findByOrderNumberInContent(request.getContent(), amount);
            if (byOrderNumber.isPresent()) {
                return byOrderNumber;
            }
        }

        return Optional.empty();
    }

    private Optional<PaymentEntity> findByOrderNumberInContent(String content, BigDecimal amount) {
        String matchedOrderNumber = normalizeToken(content);
        if (!StringUtils.hasText(matchedOrderNumber)) {
            return Optional.empty();
        }

        if (amount != null) {
            Optional<PaymentEntity> byOrderAndAmount = paymentRepository.findByNormalizedOrderNumberAndAmount(matchedOrderNumber, amount);
            if (byOrderAndAmount.isPresent()) {
                return byOrderAndAmount;
            }
            Optional<PaymentEntity> byRawOrderAndAmount = paymentRepository.findByOrderNumberAndAmount(content, amount);
            if (byRawOrderAndAmount.isPresent()) {
                return byRawOrderAndAmount;
            }
        }

        Optional<PaymentEntity> byNormalized = paymentRepository.findByNormalizedOrderNumber(matchedOrderNumber);
        if (byNormalized.isPresent()) {
            return byNormalized;
        }

        Optional<PaymentEntity> byOrderNumber = paymentRepository.findByOrderNumber(content);
        if (byOrderNumber.isPresent()) {
            return byOrderNumber;
        }

        return paymentRepository.findByPaymentReference(matchedOrderNumber);
    }

    private String normalizeToken(String value) {
        if (!StringUtils.hasText(value)) {
            return "";
        }
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD);
        return normalized.replaceAll("[^A-Za-z0-9]", "").toUpperCase();
    }

    private boolean isIncomingTransfer(String transferType) {
        return StringUtils.hasText(transferType) && "in".equalsIgnoreCase(transferType);
    }

    private void updatePaymentWithWebhook(PaymentEntity payment, SePayWebhookRequest request, String rawPayload, BigDecimal amount) {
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
        payment.setUpdatedAt(LocalDateTime.now());
        payment.setCompletedAt(LocalDateTime.now());
        paymentRepository.save(payment);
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


