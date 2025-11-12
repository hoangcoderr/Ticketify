package com.ticketify.event.messaging;

import com.ticketify.event.config.RabbitMQConfig;
import com.ticketify.event.entity.EventViewLog;
import com.ticketify.event.repository.EventViewLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.EventViewedEvent;

import java.time.ZoneId;

@Component
@Slf4j
@RequiredArgsConstructor
public class EventViewListener {

    private final EventViewLogRepository logRepository;

    /**
     * Lắng nghe sự kiện xem chi tiết
     */
    @RabbitListener(queues = RabbitMQConfig.EVENT_VIEWED_QUEUE)
    public void handleEventViewed(EventViewedEvent event) {
        if (event == null || event.getEventId() == null) {
            log.warn("Nhận được EventViewedEvent rỗng.");
            return;
        }

        try {
            EventViewLog viewLog = new EventViewLog(
                    event.getEventId(),
                    event.getViewedAt().atZone(ZoneId.systemDefault()).toLocalDateTime()
            );

            logRepository.save(viewLog);
        } catch (Exception e) {
            log.error("Lỗi khi ghi log lượt xem cho event {}: {}", event.getEventId(), e.getMessage());
            // Ném lỗi để RabbitMQ retry
            throw new RuntimeException("Failed to process event view log", e);
        }
    }
}