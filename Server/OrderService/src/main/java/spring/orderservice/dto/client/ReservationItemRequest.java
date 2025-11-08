package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationItemRequest {
    private String ticketTypeId;
    private Integer quantity;
}
