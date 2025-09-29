package spring.ticketservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.dto.response.TicketScanResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketScanEntity;

@Component
@RequiredArgsConstructor
public class TicketScanMapper {

    private final ModelMapper modelMapper;

    public TicketScanResponse toResponse(TicketScanEntity entity, TicketEntity ticket) {
        if (entity == null || ticket == null) return null;
        TicketScanResponse response = modelMapper.map(entity, TicketScanResponse.class);
        response.setResult(entity.getScanResult());
        response.setTicketId(ticket.getId());
        return response;
    }
}