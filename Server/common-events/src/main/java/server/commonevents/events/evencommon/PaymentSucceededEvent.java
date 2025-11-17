package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class PaymentSucceededEvent {
    String orderId;
    String paymentMethod;
    String transactionId;
    BigDecimal amountPaid;
    Instant paidAt;
}
