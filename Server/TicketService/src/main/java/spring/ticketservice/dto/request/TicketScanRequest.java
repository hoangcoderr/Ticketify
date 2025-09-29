package spring.ticketservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketScanRequest {

    @NotBlank(message = "QR Code data không được để trống")
    private String qrCodeData;

    @NotBlank(message = "Event ID không được để trống")
    private String eventId;
}
