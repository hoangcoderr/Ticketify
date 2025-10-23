package server.commonevents.events.order;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemDetail {
    private String ticketTypeName;
    private int quantity;
    private BigDecimal unitPrice;
}
