package spring.ticketservice.service;
import spring.ticketservice.dto.request.TicketTypeAdjustQuantityRequest;
import spring.ticketservice.dto.request.TicketTypeCreateRequest;
import spring.ticketservice.dto.request.TicketTypeUpdateRequest;
import spring.ticketservice.dto.response.TicketTypeDetailResponse;
import spring.ticketservice.dto.response.TicketTypeResponse;

import java.util.List;

public interface TicketTypeService {
    // Tạo loại vé mới cho sự kiện
    TicketTypeResponse createTicketType(TicketTypeCreateRequest request);
    // Cập nhật thông tin loại vé (tên, mô tả, giá, thời gian bán)
    TicketTypeResponse updateTicketType(String ticketTypeId, TicketTypeUpdateRequest request);
    // Điều chỉnh số lượng vé có sẵn
    void adjustQuantity(String ticketTypeId, TicketTypeAdjustQuantityRequest request);
    // Lấy thông tin chi tiết loại vé
    TicketTypeDetailResponse getTicketType(String ticketTypeId);
    // Lấy danh sách loại vé theo sự kiện
    List<TicketTypeResponse> getTicketTypesByEvent(String eventId);
    // Lấy danh sách loại vé theo phiên
    List<TicketTypeResponse> getTicketTypesBySession(String sessionId);
    // Xóa loại vé (nếu chưa có vé được bán)
    void deleteTicketType(String ticketTypeId);
}