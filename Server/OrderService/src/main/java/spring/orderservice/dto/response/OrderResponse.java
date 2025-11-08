package spring.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * DTO chi tiết đầy đủ của một đơn hàng.
 * Được trả về khi tạo mới hoặc lấy chi tiết một đơn hàng.
 */
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class OrderResponse {

    private String orderId;
    private String orderNumber;
    private String status;
    private String currency;
    private String eventId;
    private String eventTitle;
    private Instant eventDate;
    private String sessionId;

    private String customerUserId;
    private String customerEmail;
    private String customerName;
    private String customerPhone;

    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    private Instant createdAt;
    private Instant expiresAt;
    private Instant paidAt;

    private String paymentMethod;

    private List<OrderItemResponse> items;

}
