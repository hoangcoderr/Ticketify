package server.commonevents.events.evencommon;

import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreatedEvent {
    private String orderId;
    private String orderNumber;
    private String customerId;
    private String customerEmail;
    private BigDecimal totalAmount;
    private String currency;
    private Instant expiresAt;
}
