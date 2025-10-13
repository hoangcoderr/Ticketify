package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import spring.ticketservice.contanst.TicketStatus;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketRefundResponse {
    private String ticketId;
    private TicketStatus status;
    private String refundReason;
    private LocalDateTime refundedAt;
}