package spring.orderservice.service.client;

import spring.orderservice.dto.client.*;

public interface TicketServiceClient {

    /**
     * Lấy thông tin chi tiết (đặc biệt là giá) của một loại vé.
     * @param ticketTypeId ID của loại vé
     * @return Chi tiết loại vé (TicketTypeDetailResponse)
     */
    TicketTypeDetailResponse getTicketTypeDetails(String ticketTypeId);

    /**
     * Gửi yêu cầu giữ chỗ (reservation) sang TicketService.
     * @param request Yêu cầu chứa (userId, eventId, items...)
     * @return Thông tin nhóm giữ chỗ (ReservationGroupResponse) chứa groupId
     */
    ReservationGroupResponse createReservation(ReservationGroupCreateRequest request);

    /**
     * Gửi yêu cầu hủy một nhóm giữ chỗ (khi order PENDING bị hủy/hết hạn).
     * @param reservationGroupId ID của nhóm giữ chỗ
     * @param request Lý do hủy
     */
    void cancelReservation(String reservationGroupId, ReservationGroupCancelRequest request);

    /**
     * Gửi yêu cầu chuyển đổi (convert) vé (khi order COMPLETED).
     * Báo cho TicketService biết thanh toán đã thành công
     * và yêu cầu tạo vé thật (TicketEntity).
     * @param reservationGroupId ID của nhóm giữ chỗ
     * @param request Thông tin chủ sở hữu vé (orderId, ownerName...)
     */
    void convertReservation(String reservationGroupId, ReservationGroupConvertRequest request);
}
