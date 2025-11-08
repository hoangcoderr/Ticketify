package server.paymentservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO cho API yêu cầu rút tiền
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PayoutRequest {
    
    /**
     * ID sự kiện cần rút tiền
     */
    @NotBlank(message = "Event ID is required")
    private String eventId;
}
