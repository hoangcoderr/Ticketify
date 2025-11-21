package spring.ticketservice.service;

import spring.ticketservice.dto.request.ReservationGroupCancelRequest;
import spring.ticketservice.dto.request.ReservationGroupConvertRequest;
import spring.ticketservice.dto.request.ReservationGroupCreateRequest;
import spring.ticketservice.dto.response.ReservationGroupDetailResponse;
import spring.ticketservice.dto.response.ReservationGroupResponse;

import java.util.List;

public interface ReservationGroupService {
    // Tạo nhóm đặt chỗ vé tạm thời
    ReservationGroupResponse createReservationGroup(ReservationGroupCreateRequest request);
    // Lấy chi tiết nhóm đặt chỗ theo ID
    ReservationGroupDetailResponse getReservationGroup(String groupId);
    // Lấy danh sách nhóm đặt chỗ đang hoạt động của người dùng
    List<ReservationGroupResponse> getActiveGroupsByUser(String userId);
    // Hủy nhóm đặt chỗ
    void cancelReservationGroup(String groupId, ReservationGroupCancelRequest request);
    // Chuyển đổi nhóm đặt chỗ thành vé chính thức
    void convertReservationGroup(String groupId, ReservationGroupConvertRequest request);
    // Hết hạn các nhóm đặt chỗ đã quá thời gian giữ
    void expireReservationGroups();
    
    // Tự động hủy các Reservation hết hạn và trả về số lượng đã hủy
    int expireReservations();
}