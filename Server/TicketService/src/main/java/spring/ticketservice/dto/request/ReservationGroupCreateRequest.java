package spring.ticketservice.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupCreateRequest {

    @NotBlank
    private String eventId;

    @NotBlank
    private String sessionId;

    @NotBlank
    private String userId;

    @NotNull
    @Size(min = 1)
    @Valid
    private List<ReservationItemRequest> items;

    @Min(1)
    @Max(60)
    private Integer holdMinutes = 10;
}