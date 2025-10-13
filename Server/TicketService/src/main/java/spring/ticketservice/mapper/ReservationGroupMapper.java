package spring.ticketservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.dto.response.ReservationGroupDetailResponse;
import spring.ticketservice.dto.response.ReservationGroupResponse;
import spring.ticketservice.dto.response.TicketReservationResponse;
import spring.ticketservice.entity.ReservationGroupEntity;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ReservationGroupMapper {

    private final ModelMapper modelMapper;
    private final TicketReservationMapper ticketReservationMapper;

    public ReservationGroupResponse toResponse(ReservationGroupEntity entity) {
        return entity == null ? null : modelMapper.map(entity, ReservationGroupResponse.class);
    }

    public ReservationGroupDetailResponse toDetail(ReservationGroupEntity entity) {
        if (entity == null) return null;
        ReservationGroupDetailResponse detail = modelMapper.map(entity, ReservationGroupDetailResponse.class);
        List<TicketReservationResponse> items = entity.getItems() == null
                ? List.of()
                : entity.getItems()
                .stream()
                .map(ticketReservationMapper::toResponse)
                .collect(Collectors.toList());
        detail.setItems(items);
        return detail;
    }
}