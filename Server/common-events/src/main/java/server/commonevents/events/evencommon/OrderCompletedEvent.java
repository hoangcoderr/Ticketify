package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCompletedEvent {
    private String orderId;
    private String eventId; // Thêm eventId để PaymentService tích lũy doanh thu
    private String orderNumber;
    private String customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String eventTitle;
    private Instant eventDate;
    private BigDecimal totalAmount;
    private String currency; // Thêm currency để lưu vào EventRevenue
    private List<OrderItemDetail> items;
}
