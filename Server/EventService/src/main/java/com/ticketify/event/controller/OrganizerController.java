package com.ticketify.event.controller;

import com.ticketify.event.dto.request.OrganizerRequest;
import com.ticketify.event.dto.request.OrganizerUpdateRequest;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.dto.response.OrganizerResponse;
import com.ticketify.event.dto.response.OrganizersListResponse;
import com.ticketify.event.dto.response.ResponseFactory;
import com.ticketify.event.service.OrganizerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/events/organizers")
@RequiredArgsConstructor
public class OrganizerController {

    private final OrganizerService organizerService;

    @PostMapping
    public ResponseEntity<BaseResponse<OrganizerResponse>> create(@Valid @RequestBody OrganizerRequest request) {
        return ResponseFactory.ok(organizerService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<OrganizerResponse>> update(
            @PathVariable String id, 
            @RequestBody OrganizerUpdateRequest request) {
        return ResponseFactory.ok(organizerService.update(id, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<OrganizerResponse>> get(@PathVariable String id) {
        return ResponseFactory.ok(organizerService.getById(id));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<OrganizersListResponse>> list(
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer limit) {
        OrganizersListResponse response = organizerService.list(userId, page, limit);
        return ResponseFactory.ok(response);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<BaseResponse<List<OrganizerResponse>>> getByUserId(@PathVariable String userId) {
        List<OrganizerResponse> organizers = organizerService.getByUserId(userId);
        return ResponseFactory.ok(organizers);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> delete(@PathVariable String id) {
        // ensure exists to return 404 if not found
        organizerService.getById(id);
        organizerService.delete(id);
        return ResponseFactory.ok(null);
    }
}
