package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QrPayload {
    private String ticketId;
    private String eventId;
    private String sessionId;
    private String issuedAt;
    private String nonce;
}
