package server.paymentservice.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import server.commonevents.events.evencommon.PayoutCompletedEvent;
import server.commonevents.events.evencommon.PayoutRequestCreatedEvent;
import server.paymentservice.config.RabbitMQConfig;
import server.paymentservice.dto.external.EventDto;
import server.paymentservice.dto.external.OrganizerDto;
import server.paymentservice.dto.response.BaseResponse;
import server.paymentservice.dto.request.PayoutRequest;
import server.paymentservice.dto.response.PaginationResponse;
import server.paymentservice.dto.response.PayoutListItem;
import server.paymentservice.dto.response.PayoutListResponse;
import server.paymentservice.dto.response.PayoutResponse;
import server.paymentservice.entity.EventRevenueEntity;
import server.paymentservice.entity.PayoutRequestEntity;
import server.paymentservice.entity.PayoutStatus;
import server.paymentservice.repository.EventRevenueRepository;
import server.paymentservice.repository.PayoutRequestRepository;
import server.paymentservice.service.PayoutService;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PayoutServiceImpl implements PayoutService {

    private final PayoutRequestRepository payoutRequestRepository;
    private final EventRevenueRepository eventRevenueRepository;
    private final RabbitTemplate rabbitTemplate;
    private final WebClient gatewayWebClient; // WebClient đã config để gọi qua API Gateway
    private final ObjectMapper objectMapper;

    @Value("${payment.payout.platform-fee-rate:0.05}")
    private BigDecimal platformFeeRate; // Mặc định 5%

    @Value("${payment.payout.min-amount:100000}")
    private BigDecimal minPayoutAmount; // Số tiền tối thiểu để rút (VD: 100,000 VND)

    @Override
    @Transactional
    public PayoutResponse createPayoutRequest(PayoutRequest request, String userId) {
        log.info("Creating payout request for eventId: {}, userId: {}", request.getEventId(), userId);

        // 1. Validate quyền sở hữu - Gọi EventService để lấy thông tin Event
        EventDto event = getEventInfo(request.getEventId());
        
        String eventOrganizerId = event.getOrganizerId();
        if (eventOrganizerId == null || eventOrganizerId.trim().isEmpty()) {
            log.error("Event {} does not have an organizerId", request.getEventId());
            throw new RuntimeException("Sự kiện không có thông tin người tổ chức. Vui lòng liên hệ admin.");
        }
        
        // 2. Lấy thông tin organizer từ event để kiểm tra userId
        // userId từ request phải khớp với userId của organizer sở hữu event
        OrganizerDto eventOrganizer = getOrganizerInfo(eventOrganizerId);
        if (eventOrganizer.getUserId() == null || eventOrganizer.getUserId().trim().isEmpty()) {
            log.error("Organizer {} does not have userId", eventOrganizerId);
            throw new RuntimeException("Thông tin người tổ chức không hợp lệ. Vui lòng liên hệ admin.");
        }
        
        if (!eventOrganizer.getUserId().equals(userId)) {
            log.error("User {} does not own event {} (event belongs to user {} via organizer {})", 
                    userId, request.getEventId(), eventOrganizer.getUserId(), eventOrganizerId);
            throw new RuntimeException("Bạn không có quyền rút tiền từ sự kiện này");
        }

        // 3. Kiểm tra trạng thái Event (phải COMPLETED mới cho rút tiền)
        if (!"COMPLETED".equalsIgnoreCase(event.getStatus())) {
            log.error("Event {} status is {}, must be COMPLETED to payout", 
                    request.getEventId(), event.getStatus());
            throw new RuntimeException("Sự kiện chưa hoàn thành, không thể rút tiền");
        }

        // 4. Kiểm tra đã có yêu cầu rút tiền nào đang pending/processing không
        List<PayoutStatus> activeStatuses = Arrays.asList(
                PayoutStatus.PENDING, 
                PayoutStatus.PROCESSING
        );
        if (payoutRequestRepository.existsByEventIdAndStatusIn(request.getEventId(), activeStatuses)) {
            log.error("Event {} already has an active payout request", request.getEventId());
            throw new RuntimeException("Đã có yêu cầu rút tiền đang được xử lý cho sự kiện này");
        }

        // 5. Lấy thông tin doanh thu
        EventRevenueEntity revenue = eventRevenueRepository.findByEventId(request.getEventId())
                .orElseThrow(() -> {
                    log.error("No revenue found for event: {}", request.getEventId());
                    return new RuntimeException("Sự kiện chưa có doanh thu. Vui lòng đợi có đơn hàng thành công trước khi rút tiền.");
                });

        if (revenue.getAvailableForPayout().compareTo(minPayoutAmount) < 0) {
            log.error("Available amount {} is less than minimum {}", 
                    revenue.getAvailableForPayout(), minPayoutAmount);
            throw new RuntimeException(
                    String.format("Số tiền khả dụng (%s %s) nhỏ hơn số tiền tối thiểu để rút (%s %s)",
                            revenue.getAvailableForPayout(), revenue.getCurrency(),
                            minPayoutAmount, revenue.getCurrency())
            );
        }

        // 6. Lấy thông tin ngân hàng của Organizer (đã có từ bước 2)
        OrganizerDto organizer = eventOrganizer;
        
        if (organizer.getBankAccountNumber() == null || organizer.getBankName() == null) {
            log.error("Organizer {} has incomplete bank information", eventOrganizerId);
            throw new RuntimeException("Vui lòng cập nhật đầy đủ thông tin ngân hàng để rút tiền");
        }

        // 7. Tính toán phí và số tiền thực nhận
        BigDecimal totalRevenue = revenue.getAvailableForPayout();
        BigDecimal platformFee = totalRevenue.multiply(platformFeeRate)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal netPayoutAmount = totalRevenue.subtract(platformFee);

        // 8. Tạo PayoutRequest entity
        String payoutRequestId = "P_OUT_" + System.currentTimeMillis();
        
        Map<String, Object> bankInfo = new HashMap<>();
        bankInfo.put("bankName", organizer.getBankName());
        bankInfo.put("bankAccountNumber", organizer.getBankAccountNumber());
        bankInfo.put("bankAccountHolder", organizer.getBankAccountHolder());
        
        String bankInfoJson;
        try {
            bankInfoJson = objectMapper.writeValueAsString(bankInfo);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize bank info", e);
        }

        PayoutRequestEntity payoutRequest = PayoutRequestEntity.builder()
                .payoutRequestId(payoutRequestId)
                .eventId(request.getEventId())
                .eventTitle(event.getTitle())
                .organizerId(eventOrganizerId)
                .organizerEmail(organizer.getEmail())
                .organizerName(organizer.getFullName())
                .totalRevenue(totalRevenue)
                .platformFee(platformFee)
                .platformFeeRate(platformFeeRate)
                .netPayoutAmount(netPayoutAmount)
                .currency(revenue.getCurrency())
                .bankName(organizer.getBankName())
                .bankAccountNumber(organizer.getBankAccountNumber())
                .bankAccountHolder(organizer.getBankAccountHolder())
                .bankAccountInfo(bankInfoJson)
                .status(PayoutStatus.PENDING)
                .build();

        payoutRequest = payoutRequestRepository.save(payoutRequest);
        log.info("Created PayoutRequest: {}, amount: {} {}", 
                payoutRequestId, netPayoutAmount, revenue.getCurrency());

        // 9. Reserve số tiền trong EventRevenue (trừ availableForPayout)
        int updated = eventRevenueRepository.reservePayout(request.getEventId(), totalRevenue);
        if (updated == 0) {
            log.error("Failed to reserve payout amount for event: {}", request.getEventId());
            throw new RuntimeException("Không thể đặt trước số tiền rút, vui lòng thử lại");
        }

        // 10. Publish PayoutRequestCreatedEvent (async để gọi SePay)
        PayoutRequestCreatedEvent event1 = PayoutRequestCreatedEvent.builder()
                .payoutRequestId(payoutRequestId)
                .eventId(request.getEventId())
                .organizerId(eventOrganizerId)
                .organizerEmail(organizer.getEmail())
                .organizerName(organizer.getFullName())
                .totalRevenue(totalRevenue)
                .platformFee(platformFee)
                .netPayoutAmount(netPayoutAmount)
                .currency(revenue.getCurrency())
                .bankAccountInfo(bankInfoJson)
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.PAYMENT_EXCHANGE_NAME,
                RabbitMQConfig.PAYOUT_REQUEST_CREATED_ROUTING_KEY,
                event1
        );

        log.info("Published PayoutRequestCreatedEvent for payoutRequestId: {}", payoutRequestId);

        // 11. Return response
        return PayoutResponse.builder()
                .payoutRequestId(payoutRequestId)
                .eventId(request.getEventId())
                .totalRevenue(totalRevenue)
                .platformFee(platformFee)
                .netPayoutAmount(netPayoutAmount)
                .currency(revenue.getCurrency())
                .status(PayoutStatus.PENDING)
                .createdAt(payoutRequest.getCreatedAt())
                .message("Yêu cầu rút tiền đã được tạo và đang chờ xử lý")
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public PayoutListResponse getPayoutsForOrganizer(String organizerId, PayoutStatus status, int page, int size) {
        Pageable pageable = buildPageable(page, size);
        Page<PayoutRequestEntity> payouts = payoutRequestRepository.searchPayouts(
                organizerId,
                status,
                null,
                null,
                pageable
        );
        return toPagedResponse(payouts);
    }

    @Override
    @Transactional(readOnly = true)
    public PayoutListResponse getAllPayouts(PayoutStatus status, LocalDateTime startDate, LocalDateTime endDate, int page, int size) {
        Pageable pageable = buildPageable(page, size);
        Page<PayoutRequestEntity> payouts = payoutRequestRepository.searchPayouts(
                null,
                status,
                startDate,
                endDate,
                pageable
        );
        return toPagedResponse(payouts);
    }

    @Override
    @Transactional
    public PayoutListItem updatePayoutStatus(String payoutRequestId, PayoutStatus status, String note) {
        PayoutRequestEntity payoutRequest = payoutRequestRepository.findByPayoutRequestId(payoutRequestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy yêu cầu rút tiền: " + payoutRequestId));

        PayoutStatus previousStatus = payoutRequest.getStatus();
        LocalDateTime now = LocalDateTime.now();
        String trimmedNote = StringUtils.hasText(note) ? note.trim() : null;

        switch (status) {
            case PENDING -> {
                payoutRequest.setStatus(PayoutStatus.PENDING);
                payoutRequest.setCompletedAt(null);
                payoutRequest.setFailedAt(null);
                payoutRequest.setFailureReason(null);
            }
            case PROCESSING -> {
                payoutRequest.setStatus(PayoutStatus.PROCESSING);
                payoutRequest.setCompletedAt(null);
                payoutRequest.setFailedAt(null);
                payoutRequest.setFailureReason(null);
            }
            case COMPLETED -> {
                payoutRequest.setStatus(PayoutStatus.COMPLETED);
                if (previousStatus != PayoutStatus.COMPLETED) {
                    payoutRequest.setCompletedAt(now);
                    payoutRequest.setFailureReason(null);
                    payoutRequest.setFailedAt(null);
                    eventRevenueRepository.completePayout(
                            payoutRequest.getEventId(),
                            payoutRequest.getTotalRevenue()
                    );
                    publishPayoutCompletedEvent(payoutRequest);
                }
            }
            case FAILED -> {
                payoutRequest.setStatus(PayoutStatus.FAILED);
                payoutRequest.setFailedAt(now);
                payoutRequest.setFailureReason(trimmedNote != null ? trimmedNote : "Admin đánh dấu thất bại");
            }
            case CANCELLED -> {
                payoutRequest.setStatus(PayoutStatus.CANCELLED);
                payoutRequest.setFailureReason(trimmedNote);
                payoutRequest.setFailedAt(null);
                payoutRequest.setCompletedAt(null);
            }
            default -> throw new IllegalArgumentException("Trạng thái không được hỗ trợ: " + status);
        }

        payoutRequest.setAdminNote(trimmedNote);
        payoutRequest = payoutRequestRepository.save(payoutRequest);
        return toListItem(payoutRequest);
    }

    @Override
    @Transactional
    public void handlePayoutWebhook(String payoutTransactionId, String status) {
        log.info("Handling payout webhook for SePay txnId: {}, status: {}", payoutTransactionId, status);

        // 1. Tìm PayoutRequest theo sepayPayoutTransactionId
        PayoutRequestEntity payoutRequest = payoutRequestRepository
                .findBySepayPayoutTransactionId(payoutTransactionId)
                .orElseThrow(() -> {
                    log.error("PayoutRequest not found for SePay txnId: {}", payoutTransactionId);
                    return new RuntimeException("Payout request not found for txnId: " + payoutTransactionId);
                });

        // 2. Cập nhật status
        payoutRequest.setSepayStatus(status);

        if ("COMPLETED".equalsIgnoreCase(status)) {
            payoutRequest.setStatus(PayoutStatus.COMPLETED);
            payoutRequest.setCompletedAt(LocalDateTime.now());
            payoutRequestRepository.save(payoutRequest);

            log.info("Payout completed for event: {}, payoutRequestId: {}, amount: {} {}",
                    payoutRequest.getEventId(), payoutRequest.getPayoutRequestId(),
                    payoutRequest.getNetPayoutAmount(), payoutRequest.getCurrency());

            // 3. Cập nhật EventRevenue (totalPayout)
            eventRevenueRepository.completePayout(
                    payoutRequest.getEventId(), 
                    payoutRequest.getTotalRevenue()
            );

            // 4. Publish PayoutCompletedEvent để NotificationService gửi email
            publishPayoutCompletedEvent(payoutRequest);

        } else if ("FAILED".equalsIgnoreCase(status)) {
            payoutRequest.setStatus(PayoutStatus.FAILED);
            payoutRequest.setFailedAt(LocalDateTime.now());
            payoutRequest.setFailureReason("Giao dịch thất bại từ SePay");
            payoutRequestRepository.save(payoutRequest);

            log.error("Payout failed for payoutRequestId: {}, event: {}",
                    payoutRequest.getPayoutRequestId(), payoutRequest.getEventId());

            // TODO: Hoàn trả availableForPayout trong EventRevenue
            // eventRevenueRepository.reservePayout sẽ bị rollback logic

        } else {
            // PENDING, PROCESSING, etc.
            payoutRequestRepository.save(payoutRequest);
            log.info("Payout status updated to: {} for payoutRequestId: {}", 
                    status, payoutRequest.getPayoutRequestId());
        }
    }

    private Pageable buildPageable(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    private PayoutListResponse toPagedResponse(Page<PayoutRequestEntity> payouts) {
        return PayoutListResponse.builder()
                .payouts(payouts.getContent()
                        .stream()
                        .map(this::toListItem)
                        .collect(Collectors.toList()))
                .pagination(PaginationResponse.builder()
                        .currentPage(payouts.getNumber())
                        .totalPages(payouts.getTotalPages())
                        .totalItems(payouts.getTotalElements())
                        .build())
                .build();
    }

    private PayoutListItem toListItem(PayoutRequestEntity entity) {
        return PayoutListItem.builder()
                .payoutRequestId(entity.getPayoutRequestId())
                .eventId(entity.getEventId())
                .eventTitle(entity.getEventTitle())
                .organizerId(entity.getOrganizerId())
                .organizerName(entity.getOrganizerName())
                .totalRevenue(entity.getTotalRevenue())
                .platformFee(entity.getPlatformFee())
                .netPayoutAmount(entity.getNetPayoutAmount())
                .currency(entity.getCurrency())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .completedAt(entity.getCompletedAt())
                .failedAt(entity.getFailedAt())
                .bankName(entity.getBankName())
                .bankAccountNumberMasked(maskBankAccount(entity.getBankAccountNumber()))
                .bankAccountHolder(entity.getBankAccountHolder())
                .adminNote(entity.getAdminNote())
                .build();
    }

    /**
     * Gọi EventService để lấy thông tin Event
     */
    private EventDto getEventInfo(String eventId) {
        try {
            // EventService trả về BaseResponse<EventDetailResponse>, cần deserialize đúng
            BaseResponse<EventDto> response = gatewayWebClient.get()
                    .uri("/api/events/{eventId}", eventId)
                    .retrieve()
                    .bodyToMono(new org.springframework.core.ParameterizedTypeReference<BaseResponse<EventDto>>() {})
                    .block();
            
            if (response == null) {
                log.error("Received null response for eventId: {}", eventId);
                throw new RuntimeException("Không nhận được phản hồi từ dịch vụ sự kiện");
            }
            
            if (!"100".equals(response.getStatus())) {
                log.error("EventService returned error status: {}, description: {} for eventId: {}", 
                        response.getStatus(), response.getDescription(), eventId);
                throw new RuntimeException(
                    String.format("Lỗi từ dịch vụ sự kiện: %s", 
                        response.getDescription() != null ? response.getDescription() : "Unknown error"));
            }
            
            EventDto event = response.getData();
            if (event == null) {
                log.error("Event data is null in response for eventId: {}", eventId);
                throw new RuntimeException("Không tìm thấy thông tin sự kiện");
            }
            
            // Log để debug
            log.debug("Received event info for eventId: {}, organizer: {}, organizerId: {}", 
                    eventId, event.getOrganizer(), event.getOrganizerId());
            
            return event;
        } catch (WebClientResponseException e) {
            int statusCode = e.getStatusCode().value();
            String errorMessage = switch (statusCode) {
                case 503 -> String.format(
                    "Dịch vụ sự kiện hiện không khả dụng (Service Unavailable). " +
                    "Vui lòng thử lại sau. EventId: %s", eventId);
                case 404 -> String.format(
                    "Không tìm thấy sự kiện với ID: %s", eventId);
                case 500, 502, 504 -> String.format(
                    "Lỗi từ dịch vụ sự kiện (HTTP %d). Vui lòng thử lại sau. EventId: %s", 
                    statusCode, eventId);
                default -> String.format(
                    "Không thể lấy thông tin sự kiện (HTTP %d). EventId: %s", 
                    statusCode, eventId);
            };
            log.error("Failed to get event info for eventId: {}. HTTP Status: {}, Response: {}", 
                    eventId, statusCode, e.getResponseBodyAsString(), e);
            throw new RuntimeException(errorMessage, e);
        } catch (Exception e) {
            log.error("Failed to get event info for eventId: {}", eventId, e);
            throw new RuntimeException(
                String.format("Không thể lấy thông tin sự kiện: %s. Vui lòng thử lại sau.", 
                    e.getMessage()), e);
        }
    }

    /**
     * Gọi EventService để lấy thông tin Organizer
     */
    private OrganizerDto getOrganizerInfo(String organizerId) {
        try {
            // EventService trả về BaseResponse<OrganizerResponse>, cần deserialize đúng
            BaseResponse<OrganizerDto> response = gatewayWebClient.get()
                    .uri("/api/events/organizers/{organizerId}", organizerId)
                    .retrieve()
                    .bodyToMono(new org.springframework.core.ParameterizedTypeReference<BaseResponse<OrganizerDto>>() {})
                    .block();
            
            if (response == null) {
                log.error("Received null response for organizerId: {}", organizerId);
                throw new RuntimeException("Không nhận được phản hồi từ dịch vụ sự kiện");
            }
            
            if (!"100".equals(response.getStatus())) {
                log.error("EventService returned error status: {}, description: {} for organizerId: {}", 
                        response.getStatus(), response.getDescription(), organizerId);
                throw new RuntimeException(
                    String.format("Lỗi từ dịch vụ sự kiện: %s", 
                        response.getDescription() != null ? response.getDescription() : "Unknown error"));
            }
            
            OrganizerDto organizer = response.getData();
            if (organizer == null) {
                log.error("Organizer data is null in response for organizerId: {}", organizerId);
                throw new RuntimeException("Không tìm thấy thông tin người tổ chức");
            }
            
            return organizer;
        } catch (WebClientResponseException e) {
            int statusCode = e.getStatusCode().value();
            String errorMessage = switch (statusCode) {
                case 503 -> String.format(
                    "Dịch vụ sự kiện hiện không khả dụng (Service Unavailable). " +
                    "Vui lòng thử lại sau. OrganizerId: %s", organizerId);
                case 404 -> String.format(
                    "Không tìm thấy người tổ chức với ID: %s", organizerId);
                case 500, 502, 504 -> String.format(
                    "Lỗi từ dịch vụ sự kiện (HTTP %d). Vui lòng thử lại sau. OrganizerId: %s", 
                    statusCode, organizerId);
                default -> String.format(
                    "Không thể lấy thông tin người tổ chức (HTTP %d). OrganizerId: %s", 
                    statusCode, organizerId);
            };
            log.error("Failed to get organizer info for organizerId: {}. HTTP Status: {}, Response: {}", 
                    organizerId, statusCode, e.getResponseBodyAsString(), e);
            throw new RuntimeException(errorMessage, e);
        } catch (Exception e) {
            log.error("Failed to get organizer info for organizerId: {}", organizerId, e);
            throw new RuntimeException(
                String.format("Không thể lấy thông tin người tổ chức: %s. Vui lòng thử lại sau.", 
                    e.getMessage()), e);
        }
    }

    /**
     * Publish PayoutCompletedEvent để NotificationService gửi email
     */
    private void publishPayoutCompletedEvent(PayoutRequestEntity payoutRequest) {
        // Mask bank account number (chỉ hiện 4 số cuối)
        String maskedAccount = maskBankAccount(payoutRequest.getBankAccountNumber());

        PayoutCompletedEvent event = PayoutCompletedEvent.builder()
                .payoutRequestId(payoutRequest.getPayoutRequestId())
                .eventId(payoutRequest.getEventId())
                .eventTitle(payoutRequest.getEventTitle())
                .organizerId(payoutRequest.getOrganizerId())
                .organizerEmail(payoutRequest.getOrganizerEmail())
                .organizerName(payoutRequest.getOrganizerName())
                .totalRevenue(payoutRequest.getTotalRevenue())
                .platformFee(payoutRequest.getPlatformFee())
                .netPayoutAmount(payoutRequest.getNetPayoutAmount())
                .currency(payoutRequest.getCurrency())
                .sepayPayoutTransactionId(payoutRequest.getSepayPayoutTransactionId())
                .completedAt(payoutRequest.getCompletedAt().toInstant(java.time.ZoneOffset.UTC))
                .maskedBankAccount(maskedAccount)
                .bankName(payoutRequest.getBankName())
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.PAYMENT_EXCHANGE_NAME,
                RabbitMQConfig.PAYOUT_COMPLETED_ROUTING_KEY,
                event
        );

        log.info("Published PayoutCompletedEvent for payoutRequestId: {}, email: {}",
                payoutRequest.getPayoutRequestId(), payoutRequest.getOrganizerEmail());
    }

    /**
     * Che số tài khoản ngân hàng (chỉ hiện 4 số cuối)
     */
    private String maskBankAccount(String accountNumber) {
        if (accountNumber == null || accountNumber.length() <= 4) {
            return "***";
        }
        String last4 = accountNumber.substring(accountNumber.length() - 4);
        return "***" + last4;
    }
}
