package com.ticketify.notification.messaging;

import com.ticketify.notification.config.RabbitMQConfig;
import com.ticketify.notification.dto.request.EmailNotificationRequest;
import com.ticketify.notification.service.EmailNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import server.commonevents.events.evencommon.OrderCompletedEvent;
import server.commonevents.events.evencommon.OrderItemDetail;
import server.commonevents.events.evencommon.RefundCompletedEvent;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Listener để xử lý các sự kiện liên quan đến payment/refund
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PaymentEventListener {

    private final EmailNotificationService emailNotificationService;

    /**
     * Lắng nghe sự kiện OrderCompletedEvent (từ OrderService sau khi thanh toán thành công)
     * Gửi email vé điện tử cho khách hàng
     */
    @RabbitListener(queues = RabbitMQConfig.ORDER_COMPLETED_QUEUE)
    public void handleOrderCompleted(OrderCompletedEvent event) {
        log.info("Received OrderCompletedEvent for order: {}, customer: {}, email: {}",
                event.getOrderNumber(), event.getCustomerName(), event.getCustomerEmail());
        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setUserId(event.getCustomerId());
            request.setRecipientEmail(event.getCustomerEmail());
            request.setRecipientName(event.getCustomerName());
            request.setOrderId(event.getOrderId());
            request.setEventId(event.getEventId());

            // Format event date
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
                    .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
            String eventDateTime = event.getEventDate() != null 
                    ? formatter.format(event.getEventDate()) 
                    : "Chưa xác định";

            // Tính tổng số vé và lấy thông tin loại vé
            int totalQuantity = event.getItems().stream()
                    .mapToInt(OrderItemDetail::getQuantity)
                    .sum();
            
            String ticketTypeNames = event.getItems().stream()
                    .map(item -> item.getTicketTypeName() + " (x" + item.getQuantity() + ")")
                    .collect(Collectors.joining(", "));

            // Chuẩn bị variables cho email template
            Map<String, Object> variables = new HashMap<>();
            variables.put("customerName", event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            variables.put("eventTitle", event.getEventTitle() != null ? event.getEventTitle() : "Sự kiện");
            variables.put("eventDateTime", eventDateTime);
            variables.put("venue", "Địa điểm sẽ được thông báo"); // TODO: Lấy từ event nếu có
            variables.put("ticketTypeName", ticketTypeNames);
            variables.put("ticketQuantity", totalQuantity);
            variables.put("qrCodeUrl", "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" + event.getOrderNumber());
            variables.put("orderNumber", event.getOrderNumber());
            variables.put("totalAmount", event.getTotalAmount());

            request.setVariables(variables);

            emailNotificationService.sendPaymentSuccessEmail(request);

            log.info("Payment success email (ticket) sent to: {}", event.getCustomerEmail());

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderCompletedEvent cho order {}: {}",
                    event.getOrderNumber(), e.getMessage(), e);
            // TODO: Implement retry logic hoặc dead letter queue
            throw new RuntimeException("Failed to process OrderCompletedEvent", e);
        }
    }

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
