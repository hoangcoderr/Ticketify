package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import spring.ticketservice.contanst.ScanResult;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketScanResponse {
    private String ticketId;
    private ScanResult result;
    private LocalDateTime scannedAt;

    private String ownerName;
    private String ticketTypeName;
    private String eventName;
    private String message;
}