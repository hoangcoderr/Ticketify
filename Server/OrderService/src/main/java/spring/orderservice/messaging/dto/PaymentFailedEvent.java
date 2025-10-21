package spring.orderservice.messaging.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.Instant;

@Setter@Getter@AllArgsConstructor@NoArgsConstructor
public class PaymentFailedEvent {

    @NotBlank
    private String orderId;

    // Lý do thất bại (ví dụ: "Hết tiền", "Giao dịch bị hủy", "Sai OTP")
    private String reason;

    @NotNull
    private Instant failedAt;

}