package com.ticketify.notification.messaging;

// package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.UserRegisteredEvent;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserEventListener {

    private final EmailNotificationService emailNotificationService;

    /**
     * Lắng nghe sự kiện từ UserService.
     */
    @RabbitListener(queues = RabbitMQConfig.USER_REGISTERED_QUEUE)
    public void handleUserRegistered(UserRegisteredEvent event) {
        log.info("Received UserRegisteredEvent for user: {}", event.getEmail());

        try {
            // 1. Chuyển đổi DTO Sự kiện (Event)
            //    thành DTO Request (cho API nội bộ)
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setUserId(event.getUserId());
            request.setRecipientEmail(event.getEmail());
            request.setRecipientName(event.getName());

            // 2. Thêm variables để thay thế trong template
            Map<String, Object> variables = new HashMap<>();
            variables.put("customerName", event.getName());
            variables.put("websiteUrl", "http://localhost:5173"); // Có thể config từ properties
            request.setVariables(variables);

            // 3. Gọi service nội bộ để gửi email chào mừng
            emailNotificationService.sendWelcomeEmail(request);
        } catch (Exception e) {
            throw new RuntimeException("Failed to process UserRegisteredEvent", e);
        }
    }
}
