package spring.ticketservice.service;

import spring.ticketservice.dto.request.TicketScanRequest;
import spring.ticketservice.dto.response.TicketScanResponse;

import java.util.List;

public interface TicketScanService {
    // Quét vé
    TicketScanResponse scanTicket(TicketScanRequest request);
    // Lấy lịch sử quét vé theo ID vé
    List<TicketScanResponse> getTicketScanHistory(String ticketId);
    // Lấy lịch sử quét vé theo ID sự kiện
    List<TicketScanResponse> getEventScanHistory(String eventId);
}