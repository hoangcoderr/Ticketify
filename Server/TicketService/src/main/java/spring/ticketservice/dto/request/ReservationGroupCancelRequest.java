package spring.ticketservice.dto.request;

import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupCancelRequest {

    @Size(max = 500)
    private String reason;
}