package server.paymentservice.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.OrderCreatedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.service.PaymentService;
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {
    private final PaymentService paymentService;

    @RabbitListener(queues = RabbitMQConfig.ORDER_CREATED_QUEUE)
    public void handleOrderCreated(OrderCreatedEvent event) {
        log.info("Received OrderCreatedEvent for order: {}", event.getOrderId());
        try {
            PaymentCreateRequest paymentRequest = new PaymentCreateRequest();
            paymentRequest.setOrderId(event.getOrderId());
            paymentRequest.setAmount(event.getTotalAmount());
            paymentRequest.setCurrency(event.getCurrency());
            paymentRequest.setCustomerUserId(event.getCustomerId());
            paymentRequest.setCustomerEmail(event.getCustomerEmail());
            // ... (Và các trường khác mà PaymentService.create() yêu cầu)
            paymentService.create(paymentRequest);

            log.info("Payment creation initiated for order: {}", event.getOrderId());
        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderCreatedEvent cho {}: {}",
                    event.getOrderId(), e.getMessage());
            throw new RuntimeException("Failed to process OrderCreatedEvent", e);
        }
    }
}
