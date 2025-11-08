package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * Event nội bộ trong PaymentService khi tạo yêu cầu rút tiền
 * Được publish sau khi lưu PayoutRequest vào DB
 * Listener: PayoutEventListener trong PaymentService (để gọi SePay API)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayoutRequestCreatedEvent implements Serializable {
    private static final long serialVersionUID = 1L;
    
    /**
     * ID yêu cầu rút tiền (từ PayoutRequest entity)
     */
    private String payoutRequestId;
    
    /**
     * ID sự kiện
     */
    private String eventId;
    
    /**
     * ID người tổ chức
     */
    private String organizerId;
    
    /**
     * Email người tổ chức
     */
    private String organizerEmail;
    
    /**
     * Tên người tổ chức
     */
    private String organizerName;
    
    /**
     * Tổng doanh thu
     */
    private BigDecimal totalRevenue;
    
    /**
     * Phí nền tảng (đã trừ)
     */
    private BigDecimal platformFee;
    
    /**
     * Số tiền thực nhận (sau khi trừ phí)
     */
    private BigDecimal netPayoutAmount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * Thông tin ngân hàng (JSON hoặc serialized)
     */
    private String bankAccountInfo;
}
