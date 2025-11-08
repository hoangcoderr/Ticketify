package server.paymentservice.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.TicketRefundRequestedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.service.RefundService;

/**
 * Listener để xử lý các sự kiện liên quan đến vé (refund, cancel, etc.)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TicketEventListener {

    private final RefundService refundService;

    /**
     * Xử lý sự kiện yêu cầu hoàn tiền khi người dùng hoàn vé
     * Flow:
     * 1. TicketService publish TicketRefundRequestedEvent
     * 2. PaymentService (listener này) nhận event và gọi SePay API để refund
     * 3. SePay trả về refund_id và status=PENDING
     * 4. Sau đó SePay gọi webhook khi refund thành công (status=COMPLETED)
     * 5. Webhook handler publish RefundCompletedEvent
     * 6. NotificationService nhận event và gửi email
     */
    @RabbitListener(queues = RabbitMQConfig.TICKET_REFUND_REQUESTED_QUEUE)
    public void handleTicketRefundRequested(TicketRefundRequestedEvent event) {
        log.info("Received TicketRefundRequestedEvent for ticket: {}, order: {}, amount: {} {}",
                event.getTicketId(), event.getOrderId(), event.getRefundAmount(), event.getCurrency());

        try {
            // Gọi RefundService để xử lý hoàn tiền qua SePay
            refundService.processRefund(event);

            log.info("Refund processing initiated for ticket: {}, order: {}",
                    event.getTicketId(), event.getOrderId());
        } catch (Exception e) {
            log.error("Lỗi khi xử lý TicketRefundRequestedEvent cho ticket {}, order {}: {}",
                    event.getTicketId(), event.getOrderId(), e.getMessage(), e);
            // TODO: Implement retry logic hoặc dead letter queue
            throw new RuntimeException("Failed to process TicketRefundRequestedEvent", e);
        }
    }
}
