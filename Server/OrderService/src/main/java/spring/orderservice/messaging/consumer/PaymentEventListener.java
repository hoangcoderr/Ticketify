package spring.orderservice.messaging.consumer;

// package spring.orderservice.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.PaymentFailedEvent;
import server.commonevents.events.evencommon.PaymentSucceededEvent;
import spring.orderservice.config.RabbitMQConfig;
import spring.orderservice.service.OrderService;


@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final OrderService orderService;

    @RabbitListener(queues = RabbitMQConfig.PAYMENT_SUCCEEDED_QUEUE)
    public void handlePaymentSucceeded(PaymentSucceededEvent event) {
        log.info("Received PaymentSucceededEvent for order: {}", event.getOrderId());
        try {
            orderService.handlePaymentSuccess(event);
        } catch (Exception e) {
            log.error("Lỗi khi xử lý PaymentSucceededEvent cho {}: {}", event.getOrderId(), e.getMessage(), e);
            // Không throw exception để tránh retry liên tục
            // Log lỗi và để admin xử lý sau
            // TODO: Có thể gửi notification hoặc lưu vào dead letter queue
        }
    }

    @RabbitListener(queues = RabbitMQConfig.PAYMENT_FAILED_QUEUE)
    public void handlePaymentFailed(PaymentFailedEvent event) {
        log.info("Received PaymentFailedEvent for order: {}", event.getOrderId());
        try {
            orderService.handlePaymentFailure(event);
        } catch (Exception e) {
            log.error("Lỗi khi xử lý PaymentFailedEvent cho {}: {}", event.getOrderId(), e.getMessage());
            throw new RuntimeException("Failed to process PaymentFailedEvent", e); // Để RabbitMQ retry/DLQ
        }
    }
}
