package spring.ticketservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.dto.response.TicketReservationResponse;
import spring.ticketservice.entity.TicketReservationEntity;

@Component
@RequiredArgsConstructor
public class TicketReservationMapper {

    private final ModelMapper modelMapper;

    public TicketReservationResponse toResponse(TicketReservationEntity entity) {
        if (entity == null) return null;
        TicketReservationResponse response = modelMapper.map(entity, TicketReservationResponse.class);
        response.setGroupId(entity.getGroup() != null ? entity.getGroup().getId() : null);
        return response;
    }
}