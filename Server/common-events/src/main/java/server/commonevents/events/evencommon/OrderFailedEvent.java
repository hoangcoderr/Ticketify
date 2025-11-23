package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderFailedEvent {
    private String orderId;
    private String customerEmail;
    private String reason;
    private String customerName;
    private String orderNumber;
    private String eventTitle;
    private BigDecimal totalAmount;
    private String currency;
    private Instant orderDate; // Ngày đặt hàng (createdAt)
}
