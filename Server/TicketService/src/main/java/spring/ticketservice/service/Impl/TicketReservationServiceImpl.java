package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.dto.response.TicketReservationResponse;
import spring.ticketservice.exception.ReservationNotFoundException;
import spring.ticketservice.mapper.TicketReservationMapper;
import spring.ticketservice.repository.TicketReservationRepository;
import spring.ticketservice.service.TicketReservationService;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TicketReservationServiceImpl implements TicketReservationService {

    private final TicketReservationRepository ticketReservationRepository;
    private final TicketReservationMapper ticketReservationMapper;

    @Override
    public TicketReservationResponse getReservation(String reservationId) {
        return ticketReservationRepository.findById(reservationId)
                .map(ticketReservationMapper::toResponse)
                .orElseThrow(() -> new ReservationNotFoundException(reservationId));
    }

    @Override
    public List<TicketReservationResponse> getReservationsByGroup(String groupId) {
        return ticketReservationRepository.findByGroupId(groupId)
                .stream()
                .map(ticketReservationMapper::toResponse)
                .toList();
    }
}