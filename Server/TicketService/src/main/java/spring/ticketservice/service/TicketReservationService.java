package spring.ticketservice.service;

import spring.ticketservice.dto.response.TicketReservationResponse;

import java.util.List;

public interface TicketReservationService {
    // Lấy thông tin đặt chỗ theo ID đặt chỗ
    TicketReservationResponse getReservation(String reservationId);
    // Lấy danh sách đặt chỗ theo ID nhóm đặt chỗ
    List<TicketReservationResponse> getReservationsByGroup(String groupId);
}