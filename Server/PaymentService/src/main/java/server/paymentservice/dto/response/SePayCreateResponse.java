package server.paymentservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data@AllArgsConstructor@NoArgsConstructor
public class SePayCreateResponse {
    private String transactionId; // Mã giao dịch của SePay
    private String paymentUrl; // Link cho người dùng thanh toán
    private String qrCodeUrl; // Link ảnh QR
    // ... (các trường khác SePay trả về)
}
