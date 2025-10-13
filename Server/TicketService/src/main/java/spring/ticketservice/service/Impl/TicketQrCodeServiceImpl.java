package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketQrCodeEntity;
import spring.ticketservice.exception.QrCodeExpiredException;
import spring.ticketservice.exception.QrCodeNotFoundException;
import spring.ticketservice.exception.TicketNotFoundException;
import spring.ticketservice.mapper.TicketQrCodeMapper;
import spring.ticketservice.repository.TicketQrCodeRepository;
import spring.ticketservice.repository.TicketRepository;
import spring.ticketservice.service.TicketQrCodeService;
import spring.ticketservice.util.QrImageGenerator;
import spring.ticketservice.util.QrPayloadBuilder;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class TicketQrCodeServiceImpl implements TicketQrCodeService {

    private final TicketRepository ticketRepository;
    private final TicketQrCodeRepository ticketQrCodeRepository;
    private final TicketQrCodeMapper ticketQrCodeMapper;
    private final QrPayloadBuilder qrPayloadBuilder;
    private final QrImageGenerator qrImageGenerator;

    @Override
    public TicketInfoResponse generateTicketQrCode(String ticketId, boolean includeImage) {
        TicketEntity ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        ticketQrCodeRepository.deactivateByTicketId(ticketId);

        String payloadJson = qrPayloadBuilder.build(ticket);

        String qrPayload = Base64.getEncoder()
                .encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));

        String qrImageBase64 = qrImageGenerator.generateBase64Png(qrPayload, 320);
        String qrHash = UUID.nameUUIDFromBytes(
                (qrPayload).getBytes(StandardCharsets.UTF_8)
        ).toString();

        TicketQrCodeEntity qrEntity = TicketQrCodeEntity.builder()
                .ticket(ticket)
                .qrCodeData(qrPayload)
                .qrCodeHash(qrHash)
                .isActive(true)
                .build();

        TicketQrCodeEntity saved = ticketQrCodeRepository.save(qrEntity);
        return ticketQrCodeMapper.toInfoResponse(ticket, saved, qrImageBase64);
    }

    @Override
    @Transactional(readOnly = true)
    public TicketInfoResponse fetchActiveQrCode(String ticketId, boolean includeImage) {
        TicketEntity ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new TicketNotFoundException(ticketId));

        TicketQrCodeEntity qrEntity = ticketQrCodeRepository.findByTicketId(ticketId)
                .orElseThrow(() -> new QrCodeNotFoundException(ticketId));

        if (!Boolean.TRUE.equals(qrEntity.getIsActive())) {
            throw new QrCodeExpiredException(ticketId);
        }
        String qrImageBase64 = qrImageGenerator.generateBase64Png(qrEntity.getQrCodeData(), 320);
        return ticketQrCodeMapper.toInfoResponse(ticket, qrEntity, qrImageBase64);
    }

}