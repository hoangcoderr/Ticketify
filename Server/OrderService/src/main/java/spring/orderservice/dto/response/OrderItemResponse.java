package spring.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class OrderItemResponse {

    private String ticketTypeId;
    private String ticketTypeName;
    private BigDecimal unitPrice;
    private int quantity;
    private BigDecimal totalPrice; // quantity * unitPrice
}
