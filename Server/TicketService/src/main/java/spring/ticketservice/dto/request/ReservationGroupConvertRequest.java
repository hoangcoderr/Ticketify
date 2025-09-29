package spring.ticketservice.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupConvertRequest {

    @NotBlank
    private String orderId;

    @NotBlank
    private String userId;

    @NotBlank
    @Email
    @Size(max = 255)
    private String ownerEmail;

    @NotBlank
    @Size(max = 255)
    private String ownerName;

    @Size(max = 20)
    private String ownerPhone;
}