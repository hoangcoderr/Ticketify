package spring.ticketservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.ticketservice.dto.request.TicketRefundRequest;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.TicketRefundResponse;
import spring.ticketservice.dto.response.TicketResponse;
import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import spring.ticketservice.service.TicketService;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @GetMapping("/{ticketId}")
    public ResponseEntity<BaseResponse<TicketResponse>> get(@PathVariable String ticketId) {
        return ResponseFactory.ok(ticketService.getTicket(ticketId));
    }


    @GetMapping("/users/{userId}")
    public ResponseEntity<BaseResponse<Page<TicketResponse>>> getByUser(
            @PathVariable String userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseFactory.ok(ticketService.getTicketsByUser(userId, pageable));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<BaseResponse<List<TicketResponse>>> getByOrder(@PathVariable String orderId) {
        return ResponseFactory.ok(ticketService.getTicketsByOrder(orderId));
    }

    @PostMapping("/refund")
    public ResponseEntity<BaseResponse<TicketRefundResponse>> refund(
            @Valid @RequestBody TicketRefundRequest request) {
        return ResponseFactory.ok(ticketService.refundTicket(request));
    }

    @GetMapping("/{ticketId}/info")
    public ResponseEntity<BaseResponse<TicketInfoResponse>> info(@PathVariable String ticketId) {
        return ResponseFactory.ok(ticketService.getTicketInfo(ticketId));
    }
}