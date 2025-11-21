package server.paymentservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import server.paymentservice.dto.request.PayoutRequest;
import server.paymentservice.dto.request.PayoutStatusUpdateRequest;
import server.paymentservice.dto.response.BaseResponse;
import server.paymentservice.dto.response.PayoutListItem;
import server.paymentservice.dto.response.PayoutListResponse;
import server.paymentservice.dto.response.PayoutResponse;
import server.paymentservice.dto.response.ResponseFactory;
import server.paymentservice.entity.PayoutStatus;
import server.paymentservice.service.PayoutService;

import java.time.LocalDateTime;

/**
 * Controller xử lý API rút tiền cho người tổ chức sự kiện
 */
@RestController
@RequestMapping("/api/payments/payouts")
@RequiredArgsConstructor
@Slf4j
public class PayoutController {

    private final PayoutService payoutService;

    /**
     * API để người tổ chức yêu cầu rút tiền từ sự kiện
     * POST /api/payments/payouts/request
     * 
     * Yêu cầu:
     * - JWT authentication (qua API Gateway)
     * - X-User-Id header (thêm bởi API Gateway) - đây là userId, không phải organizerId
     * - Người dùng phải là owner của organizer sở hữu event (userId phải khớp với userId của organizer)
     * 
     * @param request chứa eventId
     * @param userId User ID từ X-User-Id header (sẽ được so sánh với userId của organizer sở hữu event)
     * @return 202 ACCEPTED với PayoutResponse
     */
    @PostMapping("/request")
    public ResponseEntity<PayoutResponse> requestPayout(
            @Valid @RequestBody PayoutRequest request,
            @RequestHeader("X-User-Id") String userId) {

        log.info("Payout request received for eventId: {}, userId: {}", 
                request.getEventId(), userId);

        try {
            PayoutResponse response = payoutService.createPayoutRequest(request, userId);

            return ResponseEntity
                    .status(HttpStatus.ACCEPTED) // 202 ACCEPTED
                    .body(response);

        } catch (RuntimeException e) {
            log.error("Failed to create payout request for eventId: {}, userId: {}: {}",
                    request.getEventId(), userId, e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(null);
        }
    }

    @GetMapping("/organizers/me")
    public ResponseEntity<BaseResponse<PayoutListResponse>> getMyPayouts(
            @RequestHeader("X-User-Id") String organizerId,
            @RequestParam(required = false) PayoutStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        PayoutListResponse data = payoutService.getPayoutsForOrganizer(organizerId, status, page, size);
        return ResponseFactory.ok(data);
    }

    @GetMapping
    public ResponseEntity<BaseResponse<PayoutListResponse>> getAllPayouts(
            @RequestParam(required = false) PayoutStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        PayoutListResponse data = payoutService.getAllPayouts(status, startDate, endDate, page, size);
        return ResponseFactory.ok(data);
    }

    @PutMapping("/{payoutRequestId}/status")
    public ResponseEntity<BaseResponse<PayoutListItem>> updateStatus(
            @PathVariable String payoutRequestId,
            @Valid @RequestBody PayoutStatusUpdateRequest request
    ) {
        PayoutListItem updated = payoutService.updatePayoutStatus(
                payoutRequestId,
                request.getStatus(),
                request.getNote()
        );
        return ResponseFactory.ok(updated);
    }

    // TODO: Thêm endpoint GET /api/payments/payouts/{payoutRequestId} để lấy thông tin chi tiết
    // TODO: Thêm endpoint GET /api/payments/payouts/events/{eventId} để lấy lịch sử rút tiền của event
    // TODO: Thêm endpoint GET /api/payments/payouts/organizers/{organizerId} để lấy lịch sử rút tiền của organizer
}
