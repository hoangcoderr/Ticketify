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

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Locale;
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
        log.info("Received OrderFailedEvent for order: {}, customer: {}, email: {}",
                event.getOrderNumber(), event.getCustomerName(), event.getCustomerEmail());

        try {
            EmailNotificationRequest request = new EmailNotificationRequest();
            request.setRecipientEmail(event.getCustomerEmail());
            request.setOrderId(event.getOrderId());
            request.setRecipientName(event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");

            // Format order date (ngày đặt hàng)
            DateTimeFormatter orderDateFormatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")
                    .withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
            String orderDate = event.getOrderDate() != null
                    ? orderDateFormatter.format(event.getOrderDate())
                    : "Chưa xác định";

            // Format total amount với định dạng tiền tệ
            String totalAmountFormatted = formatCurrency(
                    event.getTotalAmount(), 
                    event.getCurrency() != null ? event.getCurrency() : "VND"
            );

            // Chuẩn bị variables cho email template
            Map<String, Object> variables = new HashMap<>();
            variables.put("customerName", event.getCustomerName() != null ? event.getCustomerName() : "Khách hàng");
            variables.put("orderNumber", event.getOrderNumber() != null ? event.getOrderNumber() : event.getOrderId());
            variables.put("eventTitle", event.getEventTitle() != null ? event.getEventTitle() : "Sự kiện");
            variables.put("orderDate", orderDate);
            variables.put("totalAmount", totalAmountFormatted);
            variables.put("failureReason", event.getReason() != null ? event.getReason() : "Không xác định");
            // Alias cho backward compatibility
            variables.put("reason", event.getReason() != null ? event.getReason() : "Không xác định");
            variables.put("orderId", event.getOrderId());

            log.debug("Prepared template variables for order failed email: {}", variables.keySet());

            request.setVariables(variables);

            emailNotificationService.sendOrderFailedEmail(request);

            log.info("Order failed email sent successfully to: {} for order: {}",
                    event.getCustomerEmail(), event.getOrderNumber());

        } catch (Exception e) {
            log.error("Lỗi khi xử lý OrderFailedEvent cho {}: {}",
                    event.getOrderId(), e.getMessage(), e);
            throw new RuntimeException("Failed to process OrderFailedEvent", e); // Báo cho RabbitMQ biết
        }
    }

    /**
     * Format số tiền với định dạng tiền tệ
     */
    private String formatCurrency(BigDecimal amount, String currency) {
        if (amount == null) {
            return "0";
        }

        try {
            // Format số với dấu phẩy phân cách hàng nghìn
            NumberFormat numberFormat = NumberFormat.getNumberInstance(new Locale("vi", "VN"));
            String formatted = numberFormat.format(amount);

            // Thêm đơn vị tiền tệ
            if ("VND".equalsIgnoreCase(currency)) {
                return formatted + " VND";
            } else {
                return formatted + " " + currency;
            }
        } catch (Exception e) {
            // Fallback: chỉ format số đơn giản
            return amount.toString() + " " + currency;
        }
    }
}
