package server.paymentservice.service;

import server.paymentservice.dto.request.PayoutRequest;
import server.paymentservice.dto.response.PayoutListItem;
import server.paymentservice.dto.response.PayoutListResponse;
import server.paymentservice.dto.response.PayoutResponse;
import server.paymentservice.entity.PayoutStatus;

import java.time.LocalDateTime;

/**
 * Service xử lý rút tiền cho người tổ chức sự kiện
 */
public interface PayoutService {
    
    /**
     * Tạo yêu cầu rút tiền
     * Flow:
     * 1. Validate quyền sở hữu (gọi EventService để lấy organizerId của event, rồi so sánh userId)
     * 2. Tính toán revenue, fee, net amount
     * 3. Lưu PayoutRequest với status=PENDING
     * 4. Publish PayoutRequestCreatedEvent
     * 
     * @param request request từ API
     * @param userId User ID từ X-User-Id header (không phải organizerId)
     * @return PayoutResponse
     */
    PayoutResponse createPayoutRequest(PayoutRequest request, String userId);
    
    /**
     * Xử lý webhook từ SePay khi rút tiền hoàn tất
     * Flow:
     * 1. Tìm PayoutRequest theo sepayPayoutTransactionId
     * 2. Cập nhật status=COMPLETED
     * 3. Cập nhật EventRevenue (totalPayout)
     * 4. Publish PayoutCompletedEvent
     * 
     * @param payoutTransactionId ID giao dịch từ SePay
     * @param status trạng thái từ webhook
     */
    void handlePayoutWebhook(String payoutTransactionId, String status);

    /**
     * Lấy danh sách payout của organizer hiện tại
     */
    PayoutListResponse getPayoutsForOrganizer(String organizerId, PayoutStatus status, int page, int size);

    /**
     * Admin xem danh sách payout theo bộ lọc
     */
    PayoutListResponse getAllPayouts(PayoutStatus status, LocalDateTime startDate, LocalDateTime endDate, int page, int size);

    /**
     * Admin cập nhật trạng thái payout
     */
    PayoutListItem updatePayoutStatus(String payoutRequestId, PayoutStatus status, String note);
}
