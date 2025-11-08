package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.BatchCancellationRequest;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.EventCancelledEvent; // Import DTO (đảm bảo đường dẫn đúng)

@Component
@RequiredArgsConstructor
@Slf4j
public class EventEventListener {

    private final EmailNotificationService emailNotificationService;

    @RabbitListener(queues = RabbitMQConfig.EVENT_CANCELLED_QUEUE)
    public void handleEventCancelled(EventCancelledEvent event) {
        log.warn("Received EventCancelledEvent for event ID: {}. Triggering BATCH email send.",
                event.getEventId());

        try {
            // 1. Chuyển đổi DTO Sự kiện -> DTO Request nội bộ
            BatchCancellationRequest batchRequest = new BatchCancellationRequest();
            batchRequest.setEventId(event.getEventId());
            batchRequest.setCancellationReason(event.getReason());

            // 2. Gọi service nội bộ để kích hoạt gửi email hàng loạt
            // (Service này sẽ tự tìm tất cả người mua vé)
            emailNotificationService.sendEventCancelledBatch(batchRequest);

        } catch (Exception e) {
            log.error("Lỗi khi kích hoạt gửi email hàng loạt cho sự kiện {}: {}",
                    event.getEventId(), e.getMessage());
            throw new RuntimeException("Failed to process batch event cancellation email", e); // Báo RabbitMQ
        }
    }
}
