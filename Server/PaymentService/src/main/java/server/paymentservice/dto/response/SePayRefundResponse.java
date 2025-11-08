package server.paymentservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO từ SePay API khi tạo yêu cầu hoàn tiền
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class SePayRefundResponse {
    
    /**
     * ID giao dịch hoàn tiền từ SePay
     */
    private String refundTransactionId;
    
    /**
     * Trạng thái hoàn tiền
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
}
