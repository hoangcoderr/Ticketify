package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketInfoResponse {
    private String ticketId;
    private String qrPayload;
    private String qrImageBase64;
    private LocalDateTime expiresAt;
}