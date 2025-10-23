package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeDetailResponse {
    private String id;
    private BigDecimal price;
    private String currency;
    private String ticketName;
}