package server.paymentservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import server.paymentservice.dto.request.PayoutRequest;
import server.paymentservice.dto.response.BaseResponse;
import server.paymentservice.dto.response.PayoutResponse;
import server.paymentservice.dto.response.ResponseFactory;
import server.paymentservice.service.PayoutService;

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
     * - X-User-Id header (thêm bởi API Gateway)
     * - Người dùng phải là organizer của event
     * 
     * @param request chứa eventId
     * @param organizerId ID người tổ chức (từ X-User-Id header)
     * @return 202 ACCEPTED với PayoutResponse
     */
    @PostMapping("/request")
    public ResponseEntity<PayoutResponse> requestPayout(
            @Valid @RequestBody PayoutRequest request,
            @RequestHeader("X-User-Id") String organizerId) {

        log.info("Payout request received for eventId: {}, organizerId: {}", 
                request.getEventId(), organizerId);

        try {
            PayoutResponse response = payoutService.createPayoutRequest(request, organizerId);

            return ResponseEntity
                    .status(HttpStatus.ACCEPTED) // 202 ACCEPTED
                    .body(response);

        } catch (RuntimeException e) {
            log.error("Failed to create payout request for eventId: {}, organizerId: {}: {}",
                    request.getEventId(), organizerId, e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(null);
        }
    }

    // TODO: Thêm endpoint GET /api/payments/payouts/{payoutRequestId} để lấy thông tin chi tiết
    // TODO: Thêm endpoint GET /api/payments/payouts/events/{eventId} để lấy lịch sử rút tiền của event
    // TODO: Thêm endpoint GET /api/payments/payouts/organizers/{organizerId} để lấy lịch sử rút tiền của organizer
}
