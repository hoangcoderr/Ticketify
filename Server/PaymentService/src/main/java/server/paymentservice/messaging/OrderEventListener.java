package server.paymentservice.messaging;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import server.commonevents.events.evencommon.OrderCompletedEvent;
import server.commonevents.events.evencommon.OrderCreatedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.entity.EventRevenueEntity;
import server.paymentservice.repository.EventRevenueRepository;
import server.paymentservice.service.PaymentService;

import java.math.BigDecimal;
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {
    private final PaymentService paymentService;
    private final EventRevenueRepository eventRevenueRepository;

    @RabbitListener(queues = RabbitMQConfig.ORDER_CREATED_QUEUE,
    containerFactory = "rabbitListenerContainerFactory"
            )
    public void handleOrderCreated(OrderCreatedEvent event) {
        log.info("Received OrderCreatedEvent for order: {}", event.getOrderId());
        try {
            if (event.getOrderId() == null || event.getTotalAmount() == null) {
                log.error("Invalid OrderCreatedEvent data: {}", event);
                return; // KHÔNG throw -> message bị discard (hoặc gửi DLQ)
            }
            PaymentCreateRequest paymentRequest = new PaymentCreateRequest();
            paymentRequest.setOrderId(event.getOrderId());
            paymentRequest.setOrderNumber(event.getOrderNumber());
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
            if (isRetryableError(e)) {
                throw new RuntimeException("Retryable error", e); // RabbitMQ sẽ retry
            }
        }
    }
        private boolean isRetryableError(Exception e) {
            // Ví dụ: network timeout, database connection error
            return e instanceof org.springframework.dao.DataAccessException
                    || e.getCause() instanceof java.net.SocketTimeoutException;
        }

    /**
     * Lắng nghe OrderCompletedEvent để tích lũy doanh thu cho từng Event
     * Đây là bước chuẩn bị (Bước 0) để sau này Organizer có thể rút tiền
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_COMPLETED_QUEUE)
    @Transactional
    public void handleOrderCompleted(OrderCompletedEvent event) {
        log.info("Received OrderCompletedEvent for order: {}, eventId: {}, amount: {} {}",
                event.getOrderId(), event.getEventId(), event.getTotalAmount(), event.getCurrency());

        try {
            // Kiểm tra xem EventRevenue đã tồn tại chưa
            EventRevenueEntity revenue = eventRevenueRepository.findByEventId(event.getEventId())
                    .orElse(null);

            if (revenue == null) {
                // Tạo mới nếu chưa có
                revenue = EventRevenueEntity.builder()
                        .eventId(event.getEventId())
                        .totalRevenue(event.getTotalAmount())
                        .totalOrders(1)
                        .currency(event.getCurrency())
                        .totalPayout(BigDecimal.ZERO)
                        .availableForPayout(event.getTotalAmount())
                        .build();
                eventRevenueRepository.save(revenue);

                log.info("Created EventRevenue for eventId: {}, revenue: {} {}",
                        event.getEventId(), event.getTotalAmount(), event.getCurrency());
            } else {
                // Cập nhật doanh thu hiện tại (dùng @Modifying query)
                int updated = eventRevenueRepository.addRevenue(event.getEventId(), event.getTotalAmount());
                
                if (updated > 0) {
                    log.info("Updated EventRevenue for eventId: {}, added: {} {}",
                            event.getEventId(), event.getTotalAmount(), event.getCurrency());
                } else {
                    log.error("Failed to update EventRevenue for eventId: {}", event.getEventId());
                }
            }

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderCompletedEvent cho order {}, eventId {}: {}",
                    event.getOrderId(), event.getEventId(), e.getMessage(), e);
            throw new RuntimeException("Failed to process OrderCompletedEvent", e);
        }
    }
}
