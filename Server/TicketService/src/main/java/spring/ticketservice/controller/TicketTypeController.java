package spring.ticketservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.ticketservice.dto.request.TicketTypeAdjustQuantityRequest;
import spring.ticketservice.dto.request.TicketTypeCreateRequest;
import spring.ticketservice.dto.request.TicketTypeUpdateRequest;
import spring.ticketservice.dto.response.TicketTypeDetailResponse;
import spring.ticketservice.dto.response.TicketTypeResponse;
import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import spring.ticketservice.service.TicketTypeService;

import java.util.List;

@RestController
@RequestMapping("/api/ticket-types")
@RequiredArgsConstructor
public class TicketTypeController {

    private final TicketTypeService ticketTypeService;

    @PostMapping
    public ResponseEntity<BaseResponse<TicketTypeResponse>> create(@Valid @RequestBody TicketTypeCreateRequest request) {
        return ResponseFactory.ok(ticketTypeService.createTicketType(request));
    }

    @PutMapping("/{ticketTypeId}")
    public ResponseEntity<BaseResponse<TicketTypeResponse>> update(
            @PathVariable String ticketTypeId,
            @Valid @RequestBody TicketTypeUpdateRequest request) {
        return ResponseFactory.ok(ticketTypeService.updateTicketType(ticketTypeId, request));
    }

    @PatchMapping("/{ticketTypeId}/quantity")
    public ResponseEntity<BaseResponse<Void>> adjustQuantity(
            @PathVariable String ticketTypeId,
            @Valid @RequestBody TicketTypeAdjustQuantityRequest request) {
        ticketTypeService.adjustQuantity(ticketTypeId, request);
        return ResponseFactory.ok(null);
    }

    @GetMapping("/{ticketTypeId}")
    public ResponseEntity<BaseResponse<TicketTypeDetailResponse>> get(@PathVariable String ticketTypeId) {
        return ResponseFactory.ok(ticketTypeService.getTicketType(ticketTypeId));
    }

    @GetMapping("/event/{eventId}")
    public ResponseEntity<BaseResponse<List<TicketTypeResponse>>> getByEvent(@PathVariable String eventId) {
        return ResponseFactory.ok(ticketTypeService.getTicketTypesByEvent(eventId));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<BaseResponse<List<TicketTypeResponse>>> getBySession(@PathVariable String sessionId) {
        return ResponseFactory.ok(ticketTypeService.getTicketTypesBySession(sessionId));
    }

    @DeleteMapping("/{ticketTypeId}")
    public ResponseEntity<BaseResponse<Void>> delete(@PathVariable String ticketTypeId) {
        ticketTypeService.deleteTicketType(ticketTypeId);
        return ResponseFactory.ok(null);
    }
}