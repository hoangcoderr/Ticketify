package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.contanst.ScanResult;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.dto.request.TicketScanRequest;
import spring.ticketservice.dto.response.TicketScanResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketQrCodeEntity;
import spring.ticketservice.entity.TicketScanEntity;
import spring.ticketservice.exception.InvalidQrCodeException;
import spring.ticketservice.exception.TicketAlreadyCancelledException;
import spring.ticketservice.exception.TicketAlreadyUsedException;
import spring.ticketservice.exception.TicketNotFoundException;
import spring.ticketservice.mapper.TicketScanMapper;
import spring.ticketservice.repository.TicketQrCodeRepository;
import spring.ticketservice.repository.TicketRepository;
import spring.ticketservice.repository.TicketScanRepository;
import spring.ticketservice.service.TicketScanService;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketScanServiceImpl implements TicketScanService {

    private final TicketQrCodeRepository ticketQrCodeRepository;
    private final TicketRepository ticketRepository;
    private final TicketScanRepository ticketScanRepository;
    private final TicketScanMapper ticketScanMapper;

    @Override
    public TicketScanResponse scanTicket(TicketScanRequest request) {
        LocalDateTime now = LocalDateTime.now();

        TicketQrCodeEntity qrEntity = ticketQrCodeRepository.findActiveByQrCodeData(request.getQrCodeData())
                .orElseThrow(() -> new InvalidQrCodeException(request.getQrCodeData()));

        TicketEntity ticket = qrEntity.getTicket();

        if (!ticket.getEventId().equals(request.getEventId())) {
            return recordFailure(ticket, "Vé không thuộc sự kiện hiện tại.");
        }
        if (ticket.getStatus() == TicketStatus.CANCELLED) {
            throw new TicketAlreadyCancelledException(ticket.getId());
        }
        if (ticket.getStatus() == TicketStatus.REFUNDED) {
            return recordFailure(ticket, "Vé đã được hoàn tiền.");
        }
        if (ticket.getStatus() == TicketStatus.USED) {
            throw new TicketAlreadyUsedException(ticket.getId());
        }

        ticket.setStatus(TicketStatus.USED);
        ticketRepository.save(ticket);

        qrEntity.setIsActive(false);
        ticketQrCodeRepository.save(qrEntity);

        TicketScanEntity scan = TicketScanEntity.builder()
                .ticketId(ticket.getId())
                .eventId(ticket.getEventId())
                .sessionId(ticket.getSessionId())
                .scanResult(ScanResult.SUCCESS)
                .scannedAt(now)
                .build();

        ticketScanRepository.save(scan);
        return ticketScanMapper.toResponse(scan, ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketScanResponse> getTicketScanHistory(String ticketId) {
        TicketEntity ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        return ticketScanRepository.findByTicketIdOrderByScannedAtDesc(ticketId)
                .stream()
                .map(scan -> ticketScanMapper.toResponse(scan, ticket))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TicketScanResponse> getEventScanHistory(String eventId) {
        List<TicketScanEntity> scans = ticketScanRepository.findByEventIdOrderByScannedAtDesc(eventId);
        Map<String, TicketEntity> ticketCache = new HashMap<>();
        return scans.stream()
                .map(scan -> {
                    TicketEntity ticket = ticketCache.computeIfAbsent(
                            scan.getTicketId(),
                            id -> ticketRepository.findById(id).orElse(null)
                    );
                    if (ticket == null) {
                        return null;
                    }
                    return ticketScanMapper.toResponse(scan, ticket);
                })
                .filter(Objects::nonNull)
                .toList();
    }

    private TicketScanResponse recordFailure(TicketEntity ticket, String message) {
        TicketScanEntity scan = TicketScanEntity.builder()
                .ticketId(ticket.getId())
                .eventId(ticket.getEventId())
                .sessionId(ticket.getSessionId())
                .scanResult(ScanResult.FAILED)
                .scannedAt(LocalDateTime.now())
                .description(message)
                .build();
        ticketScanRepository.save(scan);
        return ticketScanMapper.toResponse(scan, ticket);
    }
}