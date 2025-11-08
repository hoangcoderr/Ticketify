package server.paymentservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import server.paymentservice.entity.PayoutStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response DTO cho API yêu cầu rút tiền
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PayoutResponse {
    
    /**
     * ID yêu cầu rút tiền
     */
    private String payoutRequestId;
    
    /**
     * ID sự kiện
     */
    private String eventId;
    
    /**
     * Tổng doanh thu
     */
    private BigDecimal totalRevenue;
    
    /**
     * Phí nền tảng
     */
    private BigDecimal platformFee;
    
    /**
     * Số tiền thực nhận
     */
    private BigDecimal netPayoutAmount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * Trạng thái
     */
    private PayoutStatus status;
    
    /**
     * Thời gian tạo
     */
    private LocalDateTime createdAt;
    
    /**
     * Thông báo
     */
    private String message;
}
