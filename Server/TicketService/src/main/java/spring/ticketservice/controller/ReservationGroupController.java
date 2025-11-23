package spring.ticketservice.controller;


import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.ticketservice.dto.request.ReservationGroupCancelRequest;
import spring.ticketservice.dto.request.ReservationGroupConvertRequest;
import spring.ticketservice.dto.request.ReservationGroupCreateRequest;
import spring.ticketservice.dto.response.ReservationGroupDetailResponse;
import spring.ticketservice.dto.response.ReservationGroupResponse;
import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import spring.ticketservice.service.ReservationGroupService;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
@Slf4j
public class ReservationGroupController {

    private final ReservationGroupService reservationGroupService;

    @PostMapping
    public ResponseEntity<BaseResponse<ReservationGroupResponse>> create(
            @Valid @RequestBody ReservationGroupCreateRequest request) {
        return ResponseFactory.ok(reservationGroupService.createReservationGroup(request));
    }

    @GetMapping("/{groupId}")
    public ResponseEntity<BaseResponse<ReservationGroupDetailResponse>> get(@PathVariable String groupId) {
        return ResponseFactory.ok(reservationGroupService.getReservationGroup(groupId));
    }

    @GetMapping("/users/{userId}/active")
    public ResponseEntity<BaseResponse<List<ReservationGroupResponse>>> getActiveByUser(@PathVariable String userId) {
        return ResponseFactory.ok(reservationGroupService.getActiveGroupsByUser(userId));
    }

    @PostMapping("/{groupId}/cancel")
    public ResponseEntity<BaseResponse<Void>> cancel(
            @PathVariable String groupId,
            @Valid @RequestBody(required = false) ReservationGroupCancelRequest request,
            @RequestHeader(value = "X-Internal-API-Key", required = false) String apiKey) {
        log.info("🔑 Cancel reservation request: groupId={}, hasApiKey={}, reason={}", 
                groupId, apiKey != null, request != null ? request.getReason() : "none");
        reservationGroupService.cancelReservationGroup(groupId, request);
        return ResponseFactory.ok(null);
    }

    @PostMapping("/{groupId}/convert")
    public ResponseEntity<BaseResponse<Void>> convert(
            @PathVariable String groupId,
            @Valid @RequestBody ReservationGroupConvertRequest request) {
        reservationGroupService.convertReservationGroup(groupId, request);
        return ResponseFactory.ok(null);
    }

    @PostMapping("/expire")
    public ResponseEntity<BaseResponse<Integer>> expireSweep() {
        int expiredCount = reservationGroupService.expireReservations();
        return ResponseFactory.ok(expiredCount);
    }
}