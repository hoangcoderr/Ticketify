package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import spring.ticketservice.contanst.ReservationGroupStatus;
import spring.ticketservice.dto.response.TicketReservationResponse;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupDetailResponse {
    private String id;
    private String eventId;
    private String sessionId;
    private String userId;
    private ReservationGroupStatus status;
    private Integer totalQuantity;
    private LocalDateTime reservedAt;
    private LocalDateTime expiresAt;
    private String orderId;
    private String note;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<TicketReservationResponse> items;
}