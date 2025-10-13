package spring.ticketservice.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationItemRequest {

    @NotBlank
    private String ticketTypeId;

    @NotNull
    @Min(1)
    private Integer quantity;
}