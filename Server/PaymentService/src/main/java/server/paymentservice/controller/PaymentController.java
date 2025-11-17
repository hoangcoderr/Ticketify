package server.paymentservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.dto.response.PaginationResponse;
import server.paymentservice.dto.response.PaymentResponse;
import server.paymentservice.dto.response.PaymentsListResponse;
import server.paymentservice.entity.PaymentEntity;
import server.paymentservice.mapper.PaymentMapper;
import server.paymentservice.service.PaymentService;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create")
    public ResponseEntity<PaymentResponse> create(@RequestBody PaymentCreateRequest request) {
        PaymentEntity created = paymentService.create(request);
        return ResponseEntity.ok(PaymentMapper.toResponse(created));
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponse> get(@PathVariable Long paymentId) {
        PaymentEntity payment = paymentService.getById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return ResponseEntity.ok(PaymentMapper.toResponse(payment));
    }

    @GetMapping("/reference/{reference}")
    public ResponseEntity<PaymentResponse> getByReference(@PathVariable String reference) {
        PaymentEntity payment = paymentService.getByReference(reference)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
        return ResponseEntity.ok(PaymentMapper.toResponse(payment));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<PaymentsListResponse> listByOrder(
            @PathVariable String orderId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int limit
    ) {
        Pageable pageable = PageRequest.of(page, limit);
        Page<PaymentEntity> data = paymentService.listByOrder(orderId, pageable);
        PaymentsListResponse response = PaymentsListResponse.builder()
                .payments(data.getContent().stream().map(PaymentMapper::toResponse).collect(Collectors.toList()))
                .pagination(PaginationResponse.builder()
                        .currentPage(data.getNumber())
                        .totalPages(data.getTotalPages())
                        .totalItems(data.getTotalElements())
                        .build())
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{paymentId}/cancel")
    public ResponseEntity<PaymentResponse> cancel(@PathVariable Long paymentId, @RequestParam(required = false) String reason) {
        PaymentEntity cancelled = paymentService.cancel(paymentId, reason);
        return ResponseEntity.ok(PaymentMapper.toResponse(cancelled));
    }

    @PostMapping("/cleanup-expired")
    public ResponseEntity<Integer> cleanupExpired() {
        return ResponseEntity.ok(paymentService.cleanupExpired());
    }
}


