package spring.ticketservice.mapper;

import org.springframework.stereotype.Component;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketQrCodeEntity;

@Component
public class TicketQrCodeMapper {

    public TicketInfoResponse toInfoResponse(TicketEntity ticket,
                                             TicketQrCodeEntity qrEntity,
                                             String qrImageBase64) {
        if (ticket == null || qrEntity == null) {
            return null;
        }
        return TicketInfoResponse.builder()
                .ticketId(ticket.getId())
                .qrPayload(qrEntity.getQrCodeData())
                .qrImageBase64(qrImageBase64)
                .build();
    }
}