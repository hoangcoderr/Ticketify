package server.paymentservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data@AllArgsConstructor@NoArgsConstructor
public class SePayCreateResponse {
    private String transactionId; // Mã giao dịch của SePay
    private String paymentUrl; // Link cho người dùng thanh toán
    private String qrCodeUrl; // Link ảnh QR
    private String referenceCode; // Mã tham chiếu do hệ thống của bạn tạo
    // ... (các trường khác SePay trả về)
}
