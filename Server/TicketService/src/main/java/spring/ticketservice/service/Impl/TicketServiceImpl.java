package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.dto.request.TicketRefundRequest;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.TicketRefundResponse;
import spring.ticketservice.dto.response.TicketResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketQrCodeEntity;
import spring.ticketservice.exception.TicketAlreadyCancelledException;
import spring.ticketservice.exception.TicketAlreadyRefundedException;
import spring.ticketservice.exception.TicketAlreadyUsedException;
import spring.ticketservice.exception.TicketNotFoundException;
import spring.ticketservice.exception.TicketOwnershipException;
import spring.ticketservice.exception.TicketTypeNotFoundException;
import spring.ticketservice.mapper.TicketMapper;
import spring.ticketservice.mapper.TicketQrCodeMapper;
import spring.ticketservice.repository.TicketQrCodeRepository;
import spring.ticketservice.repository.TicketRepository;
import spring.ticketservice.repository.TicketTypeRepository;
import spring.ticketservice.service.TicketService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;
    private final TicketQrCodeRepository ticketQrCodeRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final TicketMapper ticketMapper;
    private final TicketQrCodeMapper ticketQrCodeMapper;

    @Override
    @Transactional(readOnly = true)
    public TicketResponse getTicket(String ticketId) {
        TicketEntity ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));
        String qrPayload = resolveActiveQrPayload(ticket);
        return ticketMapper.toResponse(ticket, qrPayload);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TicketResponse> getTicketsByUser(String userId, Pageable pageable) {
        return ticketRepository.findByOwnerUserId(userId, pageable)
                .map(ticket -> ticketMapper.toResponse(ticket, resolveActiveQrPayload(ticket)));
    }

    @Override
    public Page<TicketResponse> getTicketsByUserAndStatus(String userId, String status, Pageable pageable) {
        return ticketRepository.findByOwnerUserIdAndStatus(userId, TicketStatus.valueOf(status), pageable)
                .map(ticket -> ticketMapper.toResponse(ticket, resolveActiveQrPayload(ticket)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketResponse> getTicketsByOrder(String orderId) {
        return ticketRepository.findByOrderId(orderId)
                .stream()
                .map(ticket -> ticketMapper.toResponse(ticket, resolveActiveQrPayload(ticket)))
                .toList();
    }

    @Override
    public TicketRefundResponse refundTicket(TicketRefundRequest request) {
        TicketEntity ticket = ticketRepository.findById(request.getTicketId())
                .orElseThrow(() -> new TicketNotFoundException(request.getTicketId()));

        if (!ticket.getOwnerUserId().equals(request.getUserId())) {
            throw new TicketOwnershipException(ticket.getId());
        }

        if (ticket.getStatus() == TicketStatus.CANCELLED) {
            throw new TicketAlreadyCancelledException(ticket.getId());
        }
        if (ticket.getStatus() == TicketStatus.USED) {
            throw new TicketAlreadyUsedException(ticket.getId());
        }
        if (ticket.getStatus() == TicketStatus.REFUNDED) {
            throw new TicketAlreadyRefundedException(ticket.getId());
        }
        if (ticket.getStatus() != TicketStatus.SOLD) {
            throw new TicketAlreadyCancelledException(ticket.getId());
        }

        int affected = ticketTypeRepository.refundSoldTickets(ticket.getTicketTypeId(), 1);
        if (affected == 0) {
            throw new TicketTypeNotFoundException(ticket.getTicketTypeId());
        }

        ticket.setStatus(TicketStatus.REFUNDED);
        ticketRepository.save(ticket);

        return new TicketRefundResponse(
                ticket.getId(),
                ticket.getStatus(),
                request.getRefundReason(),
                LocalDateTime.now()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public TicketInfoResponse getTicketInfo(String ticketId) {
        TicketEntity ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        Optional<TicketQrCodeEntity> qrEntity = ticketQrCodeRepository.findByTicketId(ticket.getId())
                .filter(qr -> Boolean.TRUE.equals(qr.getIsActive()));

        if (qrEntity.isEmpty()) {
            return ticketMapper.toInfo(ticket, null);
        }

        return ticketQrCodeMapper.toInfoResponse(ticket, qrEntity.get(), null);
    }

    private String resolveActiveQrPayload(TicketEntity ticket) {
        return ticketQrCodeRepository.findByTicketId(ticket.getId())
                .filter(qr -> Boolean.TRUE.equals(qr.getIsActive()))
                .map(TicketQrCodeEntity::getQrCodeData)
                .orElse(null);
    }
}