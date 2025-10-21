package spring.orderservice.messaging.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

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
    private java.time.Instant paidAt; // Thời điểm thanh toán thành công

    @NotNull
    private java.math.BigDecimal amountPaid; // Số tiền đã trả (để đối soát)

}
