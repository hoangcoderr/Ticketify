package server.paymentservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO từ SePay API khi tạo yêu cầu rút tiền
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class SePayPayoutResponse {
    
    /**
     * ID giao dịch rút tiền từ SePay
     */
    private String payoutTransactionId;
    
    /**
     * Trạng thái rút tiền
     * - PENDING: Đang chờ xử lý
     * - PROCESSING: Đang xử lý
     * - COMPLETED: Hoàn tất (sẽ được gửi qua webhook sau)
     * - FAILED: Thất bại
     */
    private String status;
    
    /**
     * Thông báo từ SePay
     */
    private String message;
    
    /**
     * Mã lỗi (nếu có)
     */
    private String errorCode;
    
    /**
     * Thời gian ước tính hoàn tất (ISO 8601)
     */
    private String estimatedCompletionTime;
}
