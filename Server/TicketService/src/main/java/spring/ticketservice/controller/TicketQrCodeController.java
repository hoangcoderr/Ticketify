package spring.ticketservice.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import spring.ticketservice.dto.response.TicketInfoResponse;
import spring.ticketservice.dto.response.BaseResponse;
import spring.ticketservice.dto.response.ResponseFactory;
import spring.ticketservice.service.TicketQrCodeService;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketQrCodeController {

    private final TicketQrCodeService ticketQrCodeService;

    @PostMapping("/{ticketId}/qr-code")
    public ResponseEntity<BaseResponse<TicketInfoResponse>> generate(
            @PathVariable String ticketId,
            @RequestParam(name = "withImage", defaultValue = "false") boolean withImage) {
        return ResponseFactory.ok(ticketQrCodeService.generateTicketQrCode(ticketId, withImage));
    }

    @GetMapping("/{ticketId}/qr-code")
    public ResponseEntity<BaseResponse<TicketInfoResponse>> fetch(
            @PathVariable String ticketId,
            @RequestParam(name = "withImage", defaultValue = "false") boolean withImage) {
        return ResponseFactory.ok(ticketQrCodeService.fetchActiveQrCode(ticketId, withImage));
    }
}