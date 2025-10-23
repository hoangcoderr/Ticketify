package server.paymentservice.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data@AllArgsConstructor
@NoArgsConstructor

@Builder
public class SePayCreateRequest {
    private BigDecimal amount;
    private String referenceCode; // Mã đơn hàng (orderNumber)
    private String description;
    private String returnUrl; // Link quay lại shop
    private String cancelUrl; // Link hủy
    // ... (các trường khác SePay yêu cầu)
}
