package spring.orderservice.messaging.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class PaymentSucceededEvent {

    @NotBlank
    private String orderId;

    @NotBlank
    private String paymentMethod; // "MOMO", "VNPAY", "ZALOPAY"...

    @NotBlank
    private String transactionId;

    @NotNull
    private Instant paidAt; // Thời điểm thanh toán thành công

    @NotNull
    private BigDecimal amountPaid; // Số tiền đã trả (để đối soát)

}
