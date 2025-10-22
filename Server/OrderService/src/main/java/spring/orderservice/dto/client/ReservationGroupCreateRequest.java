package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupCreateRequest {
    private String eventId;
    private String sessionId;
    private String userId;
    private List<ReservationItemRequest> items;
    private Integer holdMinutes;
}
