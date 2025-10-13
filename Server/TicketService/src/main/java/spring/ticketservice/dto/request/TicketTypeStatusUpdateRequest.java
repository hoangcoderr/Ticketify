package spring.ticketservice.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeStatusUpdateRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private Boolean isActive;
}
