package com.ticketify.notification.messaging;

// package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.OrderCancelledEvent;
import server.commonevents.events.evencommon.OrderFailedEvent;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final EmailNotificationService emailNotificationService;

    /**
     * Lắng nghe sự kiện OrderCancelledEvent (do người dùng hủy)
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_CANCELLED_QUEUE)
    public void handleOrderCancelled(OrderCancelledEvent event) {
        log.info("Received OrderCancelledEvent for order: {}", event.getOrderId());

        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setRecipientEmail(event.getCustomerEmail());
            request.setOrderId(event.getOrderId());

            // Lấy thông tin từ sự kiện (nếu có) để đưa vào email template
            // (Bạn cần thêm các trường này vào DTO sự kiện nếu muốn)
//             request.setUserId(event.getCustomerId());
//             request.setRecipientName(event.getCustomerName());

            // Truyền 'reason' vào 'variables' để template email có thể hiển thị
            request.setVariables(Map.of(
                    "orderId", event.getOrderId(),
                    "reason", event.getReason()
            ));

            emailNotificationService.sendOrderCancelledEmail(request);

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderCancelledEvent cho {}: {}",
                    event.getOrderId(), e.getMessage());
            throw new RuntimeException("Failed to process OrderCancelledEvent", e); // Báo cho RabbitMQ biết
        }
    }

    /**
     * Lắng nghe sự kiện OrderFailedEvent (do thanh toán lỗi hoặc hết hạn)
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_FAILED_QUEUE)
    public void handleOrderFailed(OrderFailedEvent event) {
        log.info("Received OrderFailedEvent for order: {}", event.getOrderId());

        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setRecipientEmail(event.getCustomerEmail());
            request.setOrderId(event.getOrderId());

            // request.setUserId(event.getCustomerId());
            // request.setRecipientName(event.getCustomerName());

            request.setVariables(Map.of(
                    "orderId", event.getOrderId(),
                    "reason", event.getReason() // "Payment failed" hoặc "Order expired"
            ));

            emailNotificationService.sendOrderFailedEmail(request);

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderFailedEvent cho {}: {}",
                    event.getOrderId(), e.getMessage());
            throw new RuntimeException("Failed to process OrderFailedEvent", e); // Báo cho RabbitMQ biết
        }
    }
}
