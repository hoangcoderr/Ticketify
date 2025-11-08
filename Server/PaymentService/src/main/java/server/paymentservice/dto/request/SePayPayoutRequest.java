package server.paymentservice.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Request DTO để gọi SePay API tạo yêu cầu rút tiền (payout/chuyển khoản)
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class SePayPayoutRequest {
    
    /**
     * Mã tham chiếu rút tiền (unique, dùng payoutRequestId)
     */
    private String payoutReferenceCode;
    
    /**
     * Số tiền chuyển
     */
    private BigDecimal amount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * Tên ngân hàng
     */
    private String bankName;
    
    /**
     * Số tài khoản ngân hàng người nhận
     */
    private String bankAccountNumber;
    
    /**
     * Tên chủ tài khoản
     */
    private String bankAccountHolder;
    
    /**
     * Mô tả giao dịch
     */
    private String description;
    
    /**
     * Email người nhận (người tổ chức)
     */
    private String recipientEmail;
    
    /**
     * ID sự kiện (để tracking)
     */
    private String eventId;
}
