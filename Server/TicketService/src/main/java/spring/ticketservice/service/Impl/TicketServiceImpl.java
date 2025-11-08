package spring.ticketservice.service.Impl;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import server.commonevents.events.evencommon.TicketRefundRequestedEvent;
import spring.ticketservice.config.RabbitMQConfig;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.dto.request.TicketRefundRequest;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.TicketRefundResponse;
import spring.ticketservice.dto.response.TicketResponse;
import spring.ticketservice.entity.TicketEntity;
import spring.ticketservice.entity.TicketQrCodeEntity;
import spring.ticketservice.entity.TicketTypeEntity;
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
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class TicketServiceImpl implements TicketService {

    private final TicketRepository ticketRepository;
    private final TicketQrCodeRepository ticketQrCodeRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final TicketMapper ticketMapper;
    private final TicketQrCodeMapper ticketQrCodeMapper;
    private final RabbitTemplate rabbitTemplate;
    private static final int REFUND_BATCH_SIZE = 500;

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

        // Lấy thông tin loại vé để tính refundAmount
        TicketTypeEntity ticketType = ticketTypeRepository.findById(ticket.getTicketTypeId())
                .orElseThrow(() -> new TicketTypeNotFoundException(ticket.getTicketTypeId()));

        // Cập nhật trạng thái vé
        ticket.setStatus(TicketStatus.REFUNDED);
        ticketRepository.save(ticket);

        // Hoàn trả số lượng vé đã bán
        int affected = ticketTypeRepository.refundSoldTickets(ticket.getTicketTypeId(), 1);
        if (affected == 0) {
            log.error("Không thể cập nhật kho vé cho ticketTypeId: {}", ticket.getTicketTypeId());
        }

        // Publish event để PaymentService xử lý hoàn tiền
        TicketRefundRequestedEvent event = TicketRefundRequestedEvent.builder()
                .ticketId(ticket.getId())
                .orderId(ticket.getOrderId())
                .customerId(ticket.getOwnerUserId())
                .refundAmount(ticketType.getPrice())
                .currency(ticketType.getCurrency())
                .reason(request.getRefundReason())
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.TICKET_EXCHANGE_NAME,
                RabbitMQConfig.TICKET_REFUND_REQUESTED_ROUTING_KEY,
                event
        );

        log.info("Published TicketRefundRequestedEvent for ticket: {}, order: {}, amount: {} {}",
                ticket.getId(), ticket.getOrderId(), ticketType.getPrice(), ticketType.getCurrency());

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

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void processRefundForCancelledEvent(String eventId) {
        log.warn("Bắt đầu xử lý hoàn vé hàng loạt (có phân trang) cho sự kiện bị hủy: {}", eventId);

        // 1. Thu thập số lượng cần hoàn cho mỗi loại vé (Key = ticketTypeId, Value = số lượng)
        Map<String, Integer> refundCountsPerType = new HashMap<>();

        // 2. Bắt đầu phân trang
        Pageable pageable = PageRequest.of(0, REFUND_BATCH_SIZE);
        Page<TicketEntity> ticketPage;

        do {
            // 3. Lấy 1 trang (batch) vé
            ticketPage = ticketRepository.findByEventIdAndStatus(
                    eventId,
                    TicketStatus.SOLD,
                    pageable
            );

            List<TicketEntity> ticketsInThisPage = ticketPage.getContent();
            if (ticketsInThisPage.isEmpty()) {
                break; // Dừng nếu trang trống (dù hasNext=true)
            }

            log.info("Đang xử lý {} vé (Trang {}/{}) cho sự kiện: {}",
                    ticketsInThisPage.size(),
                    ticketPage.getNumber() + 1, // +1 vì page bắt đầu từ 0
                    ticketPage.getTotalPages(),
                    eventId
            );

            // 4. Xử lý logic cho từng vé trong trang này
            for (TicketEntity ticket : ticketsInThisPage) {
                ticket.setStatus(TicketStatus.REFUNDED);

                // Đếm số lượng
                refundCountsPerType.merge(ticket.getTicketTypeId(), 1, Integer::sum);
            }

            // 5. Lưu (cập nhật) batch vé này vào DB
            ticketRepository.saveAll(ticketsInThisPage);

            // 6. Lấy thông tin trang tiếp theo
            pageable = ticketPage.nextPageable();

        } while (ticketPage.hasNext()); // Lặp lại nếu còn trang tiếp theo

        // 7. Cập nhật lại số lượng trong kho (TicketType) (SAU KHI LẶP XONG)
        if (refundCountsPerType.isEmpty()) {
            log.info("Không tìm thấy vé nào (trạng thái SOLD) cho sự kiện bị hủy: {}", eventId);
            return;
        }

        for (Map.Entry<String, Integer> entry : refundCountsPerType.entrySet()) {
            String ticketTypeId = entry.getKey();
            Integer refundCount = entry.getValue();

            log.info("Hoàn trả {} vé đã bán (sold) cho loại vé: {}", refundCount, ticketTypeId);

            // (Đảm bảo bạn có phương thức này trong TicketTypeRepository)
            int affectedRows = ticketTypeRepository.refundSoldTickets(ticketTypeId, refundCount);

            if (affectedRows == 0) {
                log.error("Lỗi khi cập nhật kho vé (sold_quantity) cho ticketType: {}", ticketTypeId);
            }
        }

        log.warn("Hoàn tất xử lý hoàn vé hàng loạt cho sự kiện: {}", eventId);
    }

    private String resolveActiveQrPayload(TicketEntity ticket) {
        return ticketQrCodeRepository.findByTicketId(ticket.getId())
                .filter(qr -> Boolean.TRUE.equals(qr.getIsActive()))
                .map(TicketQrCodeEntity::getQrCodeData)
                .orElse(null);
    }
}