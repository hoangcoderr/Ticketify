package server.paymentservice.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentCreateRequest {
    private String orderId;
    private String orderNumber;
    private String customerUserId;
    private String customerEmail;
    private String customerName;
    private String customerPhone;
    private BigDecimal amount;
    private String currency;
    private String returnUrl;
    private String cancelUrl;
    private String paymentMethod; // COD|BANK_TRANSFER|CARD|SEPAY_VA (không dùng SePay logic lúc này)
    private String orderInfo;
}



