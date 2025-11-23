package com.ticketify.notification.service.client;

import java.util.List;

public interface TicketServiceClient {
    /**
     * Lấy danh sách tickets theo orderId
     */
    List<TicketResponse> getTicketsByOrder(String orderId);
    
    /**
     * Lấy QR code image (base64 data URI) cho một ticket
     * @param ticketId ID của ticket
     * @return QR code image dạng base64 data URI (data:image/png;base64,...) hoặc null nếu không lấy được
     */
    String getTicketQrCodeImage(String ticketId);
}

