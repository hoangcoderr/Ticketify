package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Event được gửi từ PaymentService khi hoàn tiền hoàn tất (sau khi nhận webhook từ SePay).
 * Listener: NotificationService (để gửi email xác nhận)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RefundCompletedEvent implements Serializable {
    private static final long serialVersionUID = 1L;
    
    /**
     * ID đơn hàng
     */
    private String orderId;
    
    /**
     * ID vé (để tracking)
     */
    private String ticketId;
    
    /**
     * Email khách hàng (để gửi thông báo)
     */
    private String customerEmail;
    
    /**
     * Tên khách hàng
     */
    private String customerName;
    
    /**
     * Số tiền đã hoàn
     */
    private BigDecimal refundAmount;
    
    /**
     * Đơn vị tiền tệ
     */
    private String currency;
    
    /**
     * ID giao dịch hoàn tiền từ SePay
     */
    private String refundTransactionId;
    
    /**
     * Thời gian hoàn tất
     */
    private Instant completedAt;
    
    /**
     * Tên sự kiện
     */
    private String eventTitle;
    
    /**
     * Tên loại vé
     */
    private String ticketTypeName;
    
    /**
     * Lý do hoàn tiền (để hiển thị trong email)
     */
    private String reason;
}
