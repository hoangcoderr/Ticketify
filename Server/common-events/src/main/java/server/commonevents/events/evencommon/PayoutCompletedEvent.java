package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Event được gửi từ PaymentService khi rút tiền hoàn tất (sau khi nhận webhook từ SePay)
 * Listener: NotificationService (để gửi email xác nhận cho người tổ chức)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PayoutCompletedEvent implements Serializable {
    private static final long serialVersionUID = 1L;
    
    /**
     * ID yêu cầu rút tiền
     */
    private String payoutRequestId;
    
    /**
     * ID sự kiện
     */
    private String eventId;
    
    /**
     * Tên sự kiện
     */
    private String eventTitle;
    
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
     * Phí nền tảng (5%)
     */
    private BigDecimal platformFee;
    
    /**
     * Số tiền đã chuyển (thực nhận)
     */
    private BigDecimal netPayoutAmount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * ID giao dịch rút tiền từ SePay
     */
    private String sepayPayoutTransactionId;
    
    /**
     * Thời gian hoàn tất
     */
    private Instant completedAt;
    
    /**
     * Số tài khoản ngân hàng (đã được che bớt, vd: ***1234)
     */
    private String maskedBankAccount;
    
    /**
     * Tên ngân hàng
     */
    private String bankName;
}
