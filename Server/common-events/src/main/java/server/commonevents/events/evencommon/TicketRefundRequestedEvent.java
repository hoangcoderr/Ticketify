package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Event được gửi từ TicketService khi có yêu cầu hoàn tiền.
 * Trigger: 
 * - User yêu cầu hoàn vé (POST /api/tickets/refund)
 * - Admin hủy sự kiện (EventCancelledEvent)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketRefundRequestedEvent implements Serializable {
    private static final long serialVersionUID = 1L;
    
    /**
     * ID của vé cần hoàn tiền
     */
    private String ticketId;
    
    /**
     * ID đơn hàng gốc (để tìm PaymentEntity)
     */
    private String orderId;
    
    /**
     * ID khách hàng
     */
    private String customerId;
    
    /**
     * Email khách hàng (để gửi thông báo)
     */
    private String customerEmail;
    
    /**
     * Tên khách hàng
     */
    private String customerName;
    
    /**
     * Số tiền cần hoàn
     */
    private BigDecimal refundAmount;
    
    /**
     * Đơn vị tiền tệ (VND, USD...)
     */
    private String currency;
    
    /**
     * Lý do hoàn tiền
     */
    private String reason;
    
    /**
     * Loại hoàn tiền: USER_REQUESTED, EVENT_CANCELLED
     */
    private String refundType;
    
    /**
     * Thời gian tạo yêu cầu
     */
    private Instant requestedAt;
    
    /**
     * Tên sự kiện (để hiển thị trong email)
     */
    private String eventTitle;
    
    /**
     * Tên loại vé
     */
    private String ticketTypeName;
}
