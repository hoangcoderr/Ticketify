package spring.ticketservice.controller;

// ...existing code...
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.ticketservice.dto.request.TicketScanRequest;
import spring.ticketservice.dto.response.TicketScanResponse;
import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import spring.ticketservice.service.TicketScanService;

import java.util.List;

@RestController
@RequestMapping("/api/ticket-scans")
@RequiredArgsConstructor
public class TicketScanController {

    private final TicketScanService ticketScanService;

    @PostMapping
    public ResponseEntity<BaseResponse<TicketScanResponse>> scan(@Valid @RequestBody TicketScanRequest request) {
        return ResponseFactory.ok(ticketScanService.scanTicket(request));
    }

    @GetMapping("/tickets/{ticketId}")
    public ResponseEntity<BaseResponse<List<TicketScanResponse>>> getTicketHistory(@PathVariable String ticketId) {
        return ResponseFactory.ok(ticketScanService.getTicketScanHistory(ticketId));
    }

    @GetMapping("/events/{eventId}")
    public ResponseEntity<BaseResponse<List<TicketScanResponse>>> getEventHistory(@PathVariable String eventId) {
        return ResponseFactory.ok(ticketScanService.getEventScanHistory(eventId));
    }
}