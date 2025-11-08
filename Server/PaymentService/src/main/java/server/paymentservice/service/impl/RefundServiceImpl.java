package server.paymentservice.service.impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import server.commonevents.events.evencommon.RefundCompletedEvent;
import server.commonevents.events.evencommon.TicketRefundRequestedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.SePayRefundRequest;
import server.paymentservice.dto.response.SePayRefundResponse;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.entity.RefundEntity;
import server.paymentservice.entity.RefundStatus;
import server.paymentservice.repository.PaymentRepository;
import server.paymentservice.repository.RefundRepository;
import server.paymentservice.service.RefundService;
import server.paymentservice.service.SePayClient;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
@RequiredArgsConstructor
@Slf4j
public class RefundServiceImpl implements RefundService {

    private final RefundRepository refundRepository;
    private final PaymentRepository paymentRepository;
    private final SePayClient sePayClient;
    private final RabbitTemplate rabbitTemplate;

    @Override
    @Transactional
    public void processRefund(TicketRefundRequestedEvent event) {
        log.info("Processing refund for ticket: {}, order: {}, amount: {} {}",
                event.getTicketId(), event.getOrderId(), event.getRefundAmount(), event.getCurrency());

        // 1. Kiểm tra xem đã có refund cho ticket này chưa (tránh duplicate)
        if (refundRepository.findByTicketId(event.getTicketId()).isPresent()) {
            log.warn("Refund already exists for ticket: {}, skipping", event.getTicketId());
            return;
        }

        // 2. Tìm payment entity theo orderId để lấy sepayTransactionIdOut
        PaymentEntity payment = paymentRepository.findByOrderId(event.getOrderId(), PageRequest.of(0, 1))
                .stream()
                .findFirst()
                .orElseThrow(() -> {
                    log.error("Payment not found for orderId: {}", event.getOrderId());
                    return new RuntimeException("Payment not found for order: " + event.getOrderId());
                });

        if (payment.getSepayTransactionIdOut() == null) {
            log.error("SePay transaction ID not found for payment: {}", payment.getId());
            throw new RuntimeException("SePay transaction ID not found for order: " + event.getOrderId());
        }

        // 3. Tạo RefundEntity với status=PENDING
        RefundEntity refund = RefundEntity.builder()
                .ticketId(event.getTicketId())
                .orderId(event.getOrderId())
                .customerId(event.getCustomerId())
                .customerEmail(payment.getCustomerEmail())
                .customerName(payment.getCustomerName())
                .amount(event.getRefundAmount())
                .currency(event.getCurrency())
                .reason(event.getReason())
                .status(RefundStatus.PENDING)
                .build();

        refund = refundRepository.save(refund);
        log.info("Created RefundEntity with ID: {}, status: PENDING", refund.getId());

        // 4. Gọi SePay API để tạo yêu cầu hoàn tiền
        SePayRefundRequest refundRequest = SePayRefundRequest.builder()
                .refundReferenceCode("REFUND-" + refund.getId())
                .originalTransactionId(payment.getSepayTransactionIdOut())
                .amount(event.getRefundAmount())
                .currency(event.getCurrency())
                .reason(event.getReason())
                .customerEmail(payment.getCustomerEmail())
                .build();

        try {
            SePayRefundResponse response = sePayClient.createRefund(refundRequest);

            // 5. Cập nhật RefundEntity với thông tin từ SePay
            refund.setSepayRefundTransactionId(response.getRefundTransactionId());
            refund.setSepayStatus(response.getStatus());
            refund.setStatus(RefundStatus.PROCESSING);
            refundRepository.save(refund);

            log.info("SePay refund created successfully. RefundId: {}, SePay TxnId: {}, Status: {}",
                    refund.getId(), response.getRefundTransactionId(), response.getStatus());

        } catch (Exception e) {
            log.error("Failed to create refund via SePay for ticket: {}, order: {}",
                    event.getTicketId(), event.getOrderId(), e);

            // Cập nhật status=FAILED
            refund.setStatus(RefundStatus.FAILED);
            refund.setFailedAt(LocalDateTime.now());
            refundRepository.save(refund);

            throw new RuntimeException("Failed to create SePay refund", e);
        }
    }

    @Override
    @Transactional
    public void handleRefundWebhook(String refundTransactionId, String status) {
        log.info("Handling refund webhook for SePay txnId: {}, status: {}", refundTransactionId, status);

        // 1. Tìm RefundEntity theo sepayRefundTransactionId
        RefundEntity refund = refundRepository.findBySepayRefundTransactionId(refundTransactionId)
                .orElseThrow(() -> {
                    log.error("Refund not found for SePay txnId: {}", refundTransactionId);
                    return new RuntimeException("Refund not found for txnId: " + refundTransactionId);
                });

        // 2. Cập nhật status
        refund.setSepayStatus(status);

        if ("COMPLETED".equalsIgnoreCase(status)) {
            refund.setStatus(RefundStatus.COMPLETED);
            refund.setCompletedAt(LocalDateTime.now());
            refundRepository.save(refund);

            log.info("Refund completed for ticket: {}, order: {}, refundId: {}",
                    refund.getTicketId(), refund.getOrderId(), refund.getId());

            // 3. Publish RefundCompletedEvent để NotificationService gửi email
            publishRefundCompletedEvent(refund);

        } else if ("FAILED".equalsIgnoreCase(status)) {
            refund.setStatus(RefundStatus.FAILED);
            refund.setFailedAt(LocalDateTime.now());
            refundRepository.save(refund);

            log.error("Refund failed for ticket: {}, order: {}, refundId: {}",
                    refund.getTicketId(), refund.getOrderId(), refund.getId());
        } else {
            // PENDING, PROCESSING, etc.
            refundRepository.save(refund);
            log.info("Refund status updated to: {} for refundId: {}", status, refund.getId());
        }
    }

    /**
     * Publish RefundCompletedEvent để NotificationService gửi email
     */
    private void publishRefundCompletedEvent(RefundEntity refund) {
        // TODO: Cần lấy thêm thông tin eventTitle và ticketTypeName (có thể từ TicketService hoặc lưu trong RefundEntity)
        // Hiện tại để null, NotificationService sẽ xử lý
        RefundCompletedEvent event = RefundCompletedEvent.builder()
                .orderId(refund.getOrderId())
                .ticketId(refund.getTicketId())
                .customerEmail(refund.getCustomerEmail())
                .customerName(refund.getCustomerName())
                .refundAmount(refund.getAmount())
                .currency(refund.getCurrency())
                .refundTransactionId(refund.getSepayRefundTransactionId())
                .completedAt(refund.getCompletedAt().toInstant(ZoneOffset.UTC))
                .eventTitle(null) // TODO: Lấy từ TicketService
                .ticketTypeName(null) // TODO: Lấy từ TicketService
                .reason(refund.getReason())
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.PAYMENT_EXCHANGE_NAME,
                RabbitMQConfig.REFUND_COMPLETED_ROUTING_KEY,
                event
        );

        log.info("Published RefundCompletedEvent for ticket: {}, order: {}, email: {}",
                refund.getTicketId(), refund.getOrderId(), refund.getCustomerEmail());
    }
}
