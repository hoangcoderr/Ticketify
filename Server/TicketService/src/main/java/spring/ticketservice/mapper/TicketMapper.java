package spring.ticketservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.TicketResponse;
import spring.ticketservice.entity.TicketEntity;

@Component
@RequiredArgsConstructor
public class TicketMapper {

    private final ModelMapper modelMapper;

    public TicketResponse toResponse(TicketEntity entity, String qrPayload) {
        if (entity == null) {
            return null;
        }
        TicketResponse response = modelMapper.map(entity, TicketResponse.class);
        response.setQrCodeUrl(qrPayload);
        return response;
    }

    public TicketInfoResponse toInfo(TicketEntity entity, String qrPayload) {
        if (entity == null) {
            return null;
        }
        return TicketInfoResponse.builder()
                .ticketId(entity.getId())
                .qrPayload(qrPayload)
//                .qrImageBase64(null)
                .expiresAt(null)
                .build();
    }
}