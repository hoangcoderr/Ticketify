package server.paymentservice.dto.request;

import lombok.Data;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

@Data
public class PaymentCreateRequest {
    @NotBlank
    private String orderId;

    @NotBlank
    private String orderNumber;
    private String customerUserId;
    private String customerEmail;
    private String customerName;
    private String customerPhone;
    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal amount;
    private String description;

    @NotBlank
    private String currency;
    private String returnUrl;
    private String cancelUrl;
    private String paymentMethod; // COD|BANK_TRANSFER|CARD|SEPAY_VA (không dùng SePay logic lúc này)
    private String orderInfo;
}



