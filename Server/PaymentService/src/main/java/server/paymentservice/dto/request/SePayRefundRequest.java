package server.paymentservice.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Request DTO để gọi SePay API tạo yêu cầu hoàn tiền
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SePayRefundRequest {
    
    /**
     * Mã tham chiếu hoàn tiền (unique, dùng refund ID)
     */
    private String refundReferenceCode;
    
    /**
     * ID giao dịch thanh toán gốc từ SePay (từ PaymentEntity.sepayTransactionIdOut)
     */
    private String originalTransactionId;
    
    /**
     * Số tiền hoàn
     */
    private BigDecimal amount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * Lý do hoàn tiền
     */
    private String reason;
    
    /**
     * Email khách hàng (để SePay gửi thông báo nếu cần)
     */
    private String customerEmail;
}
