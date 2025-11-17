package com.ticketify.event.controller;

import com.ticketify.event.dto.request.EventSessionRequest;
import com.ticketify.event.dto.response.EventSessionResponse;
import com.ticketify.event.dto.response.EventSessionsListResponse;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.service.EventService;
import com.ticketify.event.dto.response.ResponseFactory;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventSessionController {

    private final EventService eventService;
    @GetMapping("/{eventId}/sessions")
    public ResponseEntity<BaseResponse<EventSessionsListResponse>> getEventSessions(
            @PathVariable String eventId) {
        
        EventSessionsListResponse response = eventService.getEventSessions(eventId);
        return ResponseEntity.ok(
                ResponseFactory.success("Event sessions retrieved successfully", response)
        );
    }
    @PostMapping("/{eventId}/sessions")
    public ResponseEntity<BaseResponse<EventSessionResponse>> createEventSession(
            @PathVariable String eventId,
            @Valid @RequestBody EventSessionRequest request) {
        
        EventSessionResponse response = eventService.createEventSession(eventId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ResponseFactory.success("Event session created successfully", response)
        );
    }
    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<EventSessionResponse>> getSessionById(
            @PathVariable String sessionId) {
        
        EventSessionResponse response = eventService.getSessionById(sessionId);
        return ResponseEntity.ok(
                ResponseFactory.success("Session retrieved successfully", response)
        );
    }
    @PutMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<EventSessionResponse>> updateSession(
            @PathVariable String sessionId,
            @Valid @RequestBody EventSessionRequest request) {
        
        EventSessionResponse response = eventService.updateSession(sessionId, request);
        return ResponseEntity.ok(
                ResponseFactory.success("Session updated successfully", response)
        );
    }
    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<Void>> deleteSession(
            @PathVariable String sessionId) {
        
        eventService.deleteSession(sessionId);
        return ResponseEntity.ok(
                ResponseFactory.success("Session deleted successfully", null)
        );
    }
}
