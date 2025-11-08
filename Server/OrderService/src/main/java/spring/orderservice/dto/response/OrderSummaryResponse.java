package spring.orderservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor

public class OrderSummaryResponse {

    private String orderId;
    private String status;
    private String eventTitle;
    private Instant eventDate;
    private BigDecimal totalAmount;
    private Instant createdAt;

    private int totalTicketQuantity;

}
