package spring.ticketservice.service.Impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.contanst.ScanResult;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.dto.request.TicketScanRequest;
import spring.ticketservice.dto.response.QrPayload;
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

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class TicketScanServiceImpl implements TicketScanService {

    private final TicketQrCodeRepository ticketQrCodeRepository;
    private final TicketRepository ticketRepository;
    private final TicketScanRepository ticketScanRepository;
    private final TicketScanMapper ticketScanMapper;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public TicketScanResponse scanTicket(TicketScanRequest request) {
        LocalDateTime now = LocalDateTime.now();
        QrPayload payload;

        // BƯỚC 1: GIẢI MÃ QR CODE
        try {
            // 1. Decode Base64
            byte[] decodedBytes = Base64.getDecoder().decode(request.getQrCodeData());
            String jsonString = new String(decodedBytes, StandardCharsets.UTF_8);
            // 2. Parse JSON sang Object
            payload = objectMapper.readValue(jsonString, QrPayload.class);

        } catch (Exception e) {
            log.error("Lỗi giải mã QR: {}", e.getMessage());
            // Nếu không giải mã được => Mã QR rác/không đúng định dạng của hệ thống
            throw new InvalidQrCodeException("Mã QR không hợp lệ hoặc sai định dạng");
        }
        // --- BƯỚC 2: KIỂM TRA CHÉO DỮ LIỆU TRONG QR ---
        // Kiểm tra xem vé này có thuộc sự kiện đang quét không?
        // (So sánh eventId trong QR với eventId nhân viên chọn trên máy)
        if (!payload.getEventId().equals(request.getEventId())) {
            // Log lại nỗ lực quét sai sự kiện nhưng chưa cần truy vấn DB
            // Trả về lỗi ngay lập tức (Fast fail)
            return buildErrorResponse(null, request.getEventId(), "Vé này thuộc sự kiện khác!");
        }

        // --- BƯỚC 3: TRUY VẤN DB
        // Tìm vé theo ID lấy từ QR (Nhanh hơn tìm theo chuỗi Base64 dài)
        TicketEntity ticket = ticketRepository.findById(payload.getTicketId())
                .orElseThrow(() -> new TicketNotFoundException("Không tìm thấy vé trong hệ thống"));

        // Tìm thông tin QR Code hiện tại của vé trong DB
        TicketQrCodeEntity qrEntity = ticketQrCodeRepository.findByTicketId(payload.getTicketId())
                .orElseThrow(() -> new InvalidQrCodeException("Vé này chưa được cấp mã QR"));

        // Chuẩn bị builder cho response
        TicketScanResponse.TicketScanResponseBuilder responseBuilder = TicketScanResponse.builder()
                .ticketId(ticket.getId())
//                .eventName(request.getEventId())
                .ownerName(ticket.getOwnerName())
                .scannedAt(now);

        // --- BƯỚC 4: XÁC THỰC BẢO MẬT ---
        // Kiểm tra: Chuỗi QR người dùng đưa ra có khớp với chuỗi QR mới nhất trong DB không?
        // (Chống trường hợp: Vé bị hủy và cấp lại QR mới, nhưng khách dùng ảnh QR cũ để vào)
        if (!qrEntity.getQrCodeData().equals(request.getQrCodeData())) {
            return recordScanLog(ticket, ScanResult.FAILED, "Mã QR này đã hết hạn (đã được cấp lại mã mới)", responseBuilder);
        }

        // Kiểm tra Active
        if (!Boolean.TRUE.equals(qrEntity.getIsActive())) {
            return recordScanLog(ticket, ScanResult.FAILED, "Mã QR đã bị vô hiệu hóa", responseBuilder);
        }

        // --- BƯỚC 5: KIỂM TRA TRẠNG THÁI VÉ  ---
        if (ticket.getStatus() == TicketStatus.CANCELLED) {
            return recordScanLog(ticket, ScanResult.FAILED, "Vé đã bị HỦY", responseBuilder);
        }
        if (ticket.getStatus() == TicketStatus.REFUNDED) {
            return recordScanLog(ticket, ScanResult.FAILED, "Vé đã HOÀN TIỀN", responseBuilder);
        }
        if (ticket.getStatus() == TicketStatus.USED) {
            return recordScanLog(ticket, ScanResult.FAILED, "Vé ĐÃ SỬ DỤNG (Check-in trước đó)", responseBuilder);
        }
        // --- BƯỚC 6: CHECK-IN THÀNH CÔNG ---
        ticket.setStatus(TicketStatus.USED);
        ticketRepository.save(ticket);

        qrEntity.setIsActive(false);
        ticketQrCodeRepository.save(qrEntity);

        return recordScanLog(ticket, ScanResult.SUCCESS, "Check-in hợp lệ", responseBuilder);
    }

    // Hàm helper để xử lý lỗi khi chưa tìm thấy vé trong DB (Lỗi format, sai sự kiện)
    private TicketScanResponse buildErrorResponse(String ticketId, String eventId, String message) {
        return TicketScanResponse.builder()
                .ticketId(ticketId)
                .result(ScanResult.FAILED)
                .message(message)
                .scannedAt(LocalDateTime.now())
                .build();
    }

    private TicketScanResponse recordScanLog(TicketEntity ticket, ScanResult result, String message, TicketScanResponse.TicketScanResponseBuilder builder) {
        TicketScanEntity scanLog = TicketScanEntity.builder()
                .ticketId(ticket.getId())
                .eventId(ticket.getEventId())
                .sessionId(ticket.getSessionId())
                .scanResult(result)
                .scannedAt(LocalDateTime.now())
                .description(message)
                .build();

        ticketScanRepository.save(scanLog);

        return builder.result(result).message(message).build();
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