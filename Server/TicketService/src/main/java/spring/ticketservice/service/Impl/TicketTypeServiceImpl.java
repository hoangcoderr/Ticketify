package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.dto.request.TicketTypeAdjustQuantityRequest;
import spring.ticketservice.dto.request.TicketTypeCreateRequest;
import spring.ticketservice.dto.request.TicketTypeUpdateRequest;
import spring.ticketservice.dto.response.TicketTypeDetailResponse;
import spring.ticketservice.dto.response.TicketTypeResponse;
import spring.ticketservice.entity.TicketTypeEntity;
import spring.ticketservice.exception.TicketTypeAlreadyExistsException;
import spring.ticketservice.exception.TicketTypeNotFoundException;
import spring.ticketservice.mapper.TicketTypeMapper;
import spring.ticketservice.repository.TicketTypeRepository;
import spring.ticketservice.service.TicketTypeService;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketTypeServiceImpl implements TicketTypeService {

    private final TicketTypeRepository ticketTypeRepository;
    private final TicketTypeMapper ticketTypeMapper;

    @Override
    public TicketTypeResponse createTicketType(TicketTypeCreateRequest request) {
        LocalDateTime now = LocalDateTime.now();
        if (request.getSaleStartDatetime().isBefore(now)) {
            throw new IllegalArgumentException("Thời điểm bắt đầu bán vé phải ở tương lai.");
        }
        if (request.getSaleEndDatetime().isBefore(request.getSaleStartDatetime())) {
            throw new IllegalArgumentException("Thời điểm kết thúc bán vé phải sau thời điểm bắt đầu.");
        }
        boolean exists = ticketTypeRepository.existsByEventIdAndSessionIdAndTicketName(
                request.getEventId(), request.getSessionId(), request.getTicketName());
        if (exists) {
            throw new TicketTypeAlreadyExistsException(
                    request.getEventId(),
                    request.getSessionId(),
                    request.getTicketName()
            );
        }
        TicketTypeEntity saved = ticketTypeRepository.save(ticketTypeMapper.toEntity(request));
        return ticketTypeMapper.toResponse(saved);
    }

    @Override
    public TicketTypeResponse updateTicketType(String ticketTypeId, TicketTypeUpdateRequest request) {
        LocalDateTime now = LocalDateTime.now();
        if (request.getSaleStartDatetime().isBefore(now)) {
            throw new IllegalArgumentException("Thời điểm bắt đầu bán vé phải ở tương lai.");
        }
        if (request.getSaleEndDatetime().isBefore(request.getSaleStartDatetime())) {
            throw new IllegalArgumentException("Thời điểm kết thúc bán vé phải sau thời điểm bắt đầu.");
        }
        TicketTypeEntity entity = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new TicketTypeNotFoundException(ticketTypeId));
        ticketTypeMapper.updateEntity(request, entity);
        TicketTypeEntity updated = ticketTypeRepository.save(entity);
        return ticketTypeMapper.toResponse(updated);
    }

    @Override
    public void adjustQuantity(String ticketTypeId, TicketTypeAdjustQuantityRequest request) {
        int affected = ticketTypeRepository.increaseQuantity(ticketTypeId, request.getAdditionalQuantity());
        if (affected == 0) {
            throw new TicketTypeNotFoundException(ticketTypeId);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public TicketTypeDetailResponse getTicketType(String ticketTypeId) {
        return ticketTypeRepository.findById(ticketTypeId)
                .map(ticketTypeMapper::toDetail)
                .orElseThrow(() -> new TicketTypeNotFoundException(ticketTypeId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketTypeResponse> getTicketTypesByEvent(String eventId) {
        return ticketTypeRepository.findByEventId(eventId)
                .stream()
                .map(ticketTypeMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketTypeResponse> getTicketTypesBySession(String sessionId) {
        return ticketTypeRepository.findBySessionId(sessionId)
                .stream()
                .map(ticketTypeMapper::toResponse)
                .toList();
    }

    @Override
    public void deleteTicketType(String ticketTypeId) {
        TicketTypeEntity entity = ticketTypeRepository.findById(ticketTypeId)
                .orElseThrow(() -> new TicketTypeNotFoundException(ticketTypeId));
        ticketTypeRepository.delete(entity);
    }
}