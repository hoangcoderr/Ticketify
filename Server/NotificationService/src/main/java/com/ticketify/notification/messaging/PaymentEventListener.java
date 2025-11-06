package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.RefundCompletedEvent;

import java.util.HashMap;
import java.util.Map;

/**
 * Listener để xử lý các sự kiện liên quan đến payment/refund
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final EmailNotificationService emailNotificationService;

    /**
     * Lắng nghe sự kiện RefundCompletedEvent (từ PaymentService sau khi nhận webhook từ SePay)
     * Gửi email xác nhận hoàn tiền thành công cho khách hàng
     */
    @RabbitListener(queues = RabbitMQConfig.REFUND_COMPLETED_QUEUE)
    public void handleRefundCompleted(RefundCompletedEvent event) {
        log.info("Received RefundCompletedEvent for order: {}, ticket: {}, email: {}",
                event.getOrderId(), event.getTicketId(), event.getCustomerEmail());

        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setRecipientEmail(event.getCustomerEmail());
            request.setOrderId(event.getOrderId());

            // Chuẩn bị variables cho email template
            Map<String, Object> variables = new HashMap<>();
            variables.put("orderId", event.getOrderId());
            variables.put("ticketId", event.getTicketId());
            variables.put("customerName", event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            variables.put("refundAmount", event.getRefundAmount());
            variables.put("currency", event.getCurrency());
            variables.put("refundTransactionId", event.getRefundTransactionId());
            variables.put("completedAt", event.getCompletedAt().toString());
            variables.put("eventTitle", event.getEventTitle() != null ? event.getEventTitle() : "");
            variables.put("ticketTypeName", event.getTicketTypeName() != null ? event.getTicketTypeName() : "");
            variables.put("reason", event.getReason() != null ? event.getReason() : "Theo yêu cầu");

            request.setVariables(variables);

            emailNotificationService.sendRefundSuccessEmail(request);

            log.info("Refund success email sent to: {}", event.getCustomerEmail());

        } catch (Exception e) {
            log.error("Lỗi khi xử lý RefundCompletedEvent cho order {}, ticket {}: {}",
                    event.getOrderId(), event.getTicketId(), e.getMessage(), e);
            // TODO: Implement retry logic hoặc dead letter queue
            throw new RuntimeException("Failed to process RefundCompletedEvent", e);
        }
    }
}
