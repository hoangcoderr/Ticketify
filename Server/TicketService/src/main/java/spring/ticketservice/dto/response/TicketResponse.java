package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import spring.ticketservice.contanst.TicketStatus;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketResponse {
    private String id;
    private String eventId;
    private String sessionId;
    private String ticketTypeId;
    private String orderId;
    private String ownerUserId;
    private String ownerName;
    private String ownerEmail;
    private String ownerPhone;
    private TicketStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String qrCodeUrl;
}