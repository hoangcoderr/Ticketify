package server.paymentservice.service;

import server.commonevents.events.evencommon.TicketRefundRequestedEvent;

/**
 * Service xử lý hoàn tiền
 */
public interface RefundService {
    
    /**
     * Xử lý yêu cầu hoàn tiền từ TicketRefundRequestedEvent
     * Flow:
     * 1. Lưu RefundEntity với status=PENDING
     * 2. Tìm PaymentEntity theo orderId để lấy sepayTransactionIdOut
     * 3. Gọi SePay API createRefund
     * 4. Cập nhật RefundEntity với sepayRefundTransactionId và status=PROCESSING
     * 5. Sau đó chờ webhook từ SePay để cập nhật status=COMPLETED
     * 
     * @param event event từ TicketService
     */
    void processRefund(TicketRefundRequestedEvent event);
    
    /**
     * Xử lý webhook từ SePay khi refund hoàn tất
     * Flow:
     * 1. Tìm RefundEntity theo sepayRefundTransactionId
     * 2. Cập nhật status=COMPLETED và completedAt
     * 3. Publish RefundCompletedEvent để NotificationService gửi email
     * 
     * @param refundTransactionId ID giao dịch hoàn tiền từ SePay
     * @param status trạng thái từ webhook (COMPLETED, FAILED, etc.)
     */
    void handleRefundWebhook(String refundTransactionId, String status);
}
