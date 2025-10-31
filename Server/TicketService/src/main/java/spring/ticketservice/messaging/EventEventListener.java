package spring.ticketservice.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import spring.ticketservice.config.RabbitMQConfig;
import spring.ticketservice.service.TicketService; // Import service của bạn
import server.commonevents.events.evencommon.EventCancelledEvent; // Import DTO (đảm bảo đường dẫn đúng)

@Component
@RequiredArgsConstructor
@Slf4j
public class EventEventListener {

    private final TicketService ticketService;

    @RabbitListener(queues = RabbitMQConfig.EVENT_CANCELLED_QUEUE)
    public void handleEventCancelled(EventCancelledEvent event) {
        log.warn("Received EventCancelledEvent for event ID: {}. Reason: {}",
                event.getEventId(), event.getReason());

        try {
            // Bạn cần tạo phương thức này trong TicketService
            // để xử lý logic tìm và hoàn vé
            ticketService.processRefundForCancelledEvent(event.getEventId());

        } catch (Exception e) {
            log.error("Lỗi khi xử lý hoàn vé cho sự kiện bị hủy {}: {}",
                    event.getEventId(), e.getMessage());
            throw new RuntimeException("Failed to process event cancellation refund", e); // Báo RabbitMQ
        }
    }
}
