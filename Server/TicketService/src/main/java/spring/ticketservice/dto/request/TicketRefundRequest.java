package spring.ticketservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketRefundRequest {

    @NotBlank
    private String ticketId;

    @NotBlank
    private String userId;

    @Size(max = 500)
    private String refundReason;
}