package spring.ticketservice.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import spring.ticketservice.dto.request.TicketRefundRequest;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.TicketRefundResponse;
import spring.ticketservice.dto.response.TicketResponse;

import java.util.List;

public interface TicketService {
    // Lấy thông tin vé theo ID
    TicketResponse getTicket(String ticketId);
    // Lấy danh sách vé của người dùng với phân trang
    Page<TicketResponse> getTicketsByUser(String userId, Pageable pageable);
    // Lấy danh sách vé của người dùng theo trạng thái với phân trang
    Page<TicketResponse> getTicketsByUserAndStatus(String userId, String status, Pageable pageable);
    // Lấy danh sách vé của sự kiện với phân trang
    List<TicketResponse> getTicketsByOrder(String orderId);
    // Hoàn vé
    TicketRefundResponse refundTicket(TicketRefundRequest request);
    // Lấy thông tin chi tiết vé kèm QR
    TicketInfoResponse getTicketInfo(String ticketId);

    // Xử lý hoàn vé khi sự kiện bị hủy
    void processRefundForCancelledEvent(String eventId);
}