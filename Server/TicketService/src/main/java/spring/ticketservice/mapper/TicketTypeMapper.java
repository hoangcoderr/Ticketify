// ...existing code...
package spring.ticketservice.mapper;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;
import spring.ticketservice.dto.request.TicketTypeCreateRequest;
import spring.ticketservice.dto.request.TicketTypeUpdateRequest;
import spring.ticketservice.dto.response.TicketTypeDetailResponse;
import spring.ticketservice.dto.response.TicketTypeResponse;
import spring.ticketservice.entity.TicketTypeEntity;

@Component
@RequiredArgsConstructor
public class TicketTypeMapper {

    private final ModelMapper modelMapper;

    public TicketTypeEntity toEntity(TicketTypeCreateRequest request) {
        TicketTypeEntity entity = modelMapper.map(request, TicketTypeEntity.class);
        entity.setAvailableQuantity(request.getTotalQuantity());
        entity.setReservedQuantity(0);
        entity.setSoldQuantity(0);
        return entity;
    }

    public void updateEntity(TicketTypeUpdateRequest request, TicketTypeEntity entity) {
        if (request.getTicketName() != null) {
            entity.setTicketName(request.getTicketName());
        }
        if (request.getTicketDescription() != null) {
            entity.setTicketDescription(request.getTicketDescription());
        }
        if (request.getPrice() != null) {
            entity.setPrice(request.getPrice());
        }
        if (request.getSaleStartDatetime() != null) {
            entity.setSaleStartDatetime(request.getSaleStartDatetime());
        }
        if (request.getSaleEndDatetime() != null) {
            entity.setSaleEndDatetime(request.getSaleEndDatetime());
        }
        if (request.getIsActive() != null) {
            entity.setIsActive(request.getIsActive());
        }
    }

    public TicketTypeResponse toResponse(TicketTypeEntity entity) {
        return entity == null ? null : modelMapper.map(entity, TicketTypeResponse.class);
    }

    public TicketTypeDetailResponse toDetail(TicketTypeEntity entity) {
        return entity == null ? null : modelMapper.map(entity, TicketTypeDetailResponse.class);
    }
}