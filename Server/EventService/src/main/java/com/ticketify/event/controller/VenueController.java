package com.ticketify.event.controller;

import com.ticketify.event.dto.request.VenueRequest;
import com.ticketify.event.dto.request.VenueUpdateRequest;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.dto.response.VenueResponse;
import com.ticketify.event.dto.response.VenuesListResponse;
import com.ticketify.event.dto.response.ResponseFactory;
import com.ticketify.event.service.VenueService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/events/venues")
@RequiredArgsConstructor
public class VenueController {

    private final VenueService venueService;

    @PostMapping
    public ResponseEntity<BaseResponse<VenueResponse>> create(@Valid @RequestBody VenueRequest request) {
        return ResponseFactory.ok(venueService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<VenueResponse>> update(
            @PathVariable String id, 
            @RequestBody VenueUpdateRequest request) {
        return ResponseFactory.ok(venueService.update(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<VenueResponse>> get(@PathVariable String id) {
        return ResponseFactory.ok(venueService.getById(id));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<VenuesListResponse>> list(
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String ward,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer limit) {
        VenuesListResponse response = venueService.list(province, district, ward, page, limit);
        return ResponseFactory.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> delete(@PathVariable String id) {
        // ensure exists to return 404 if not found
        venueService.getById(id);
        venueService.delete(id);
        return ResponseFactory.ok(null);
    }
}
