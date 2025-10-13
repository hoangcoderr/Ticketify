package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import spring.ticketservice.contanst.ReservationGroupStatus;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupResponse {
    private String id;
    private String eventId;
    private String sessionId;
    private String userId;
    private ReservationGroupStatus status;
    private Integer totalQuantity;
    private LocalDateTime reservedAt;
    private LocalDateTime expiresAt;
    private String orderId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}