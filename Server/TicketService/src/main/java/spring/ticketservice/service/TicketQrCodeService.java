package spring.ticketservice.service;

import spring.ticketservice.dto.response.TicketInfoResponse;

public interface TicketQrCodeService {
    // Tạo mã QR cho vé
    TicketInfoResponse generateTicketQrCode(String ticketId, boolean includeImage);
    // Lấy mã QR đang hoạt động cho vé
    TicketInfoResponse fetchActiveQrCode(String ticketId, boolean includeImage);

}