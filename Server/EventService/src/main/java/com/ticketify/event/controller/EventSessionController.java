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

    /**
     * Get all sessions for a specific event
     * GET /api/events/{eventId}/sessions
     */
    @GetMapping("/{eventId}/sessions")
    public ResponseEntity<BaseResponse<EventSessionsListResponse>> getEventSessions(
            @PathVariable String eventId) {
        
        EventSessionsListResponse response = eventService.getEventSessions(eventId);
        return ResponseEntity.ok(
                ResponseFactory.success("Event sessions retrieved successfully", response)
        );
    }

    /**
     * Create a new session for an event
     * POST /api/events/{eventId}/sessions
     */
    @PostMapping("/{eventId}/sessions")
    public ResponseEntity<BaseResponse<EventSessionResponse>> createEventSession(
            @PathVariable String eventId,
            @Valid @RequestBody EventSessionRequest request) {
        
        EventSessionResponse response = eventService.createEventSession(eventId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ResponseFactory.success("Event session created successfully", response)
        );
    }

    /**
     * Get session by ID
     * GET /api/events/sessions/{sessionId}
     */
    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<EventSessionResponse>> getSessionById(
            @PathVariable String sessionId) {
        
        EventSessionResponse response = eventService.getSessionById(sessionId);
        return ResponseEntity.ok(
                ResponseFactory.success("Session retrieved successfully", response)
        );
    }

    /**
     * Update session by ID
     * PUT /api/events/sessions/{sessionId}
     */
    @PutMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<EventSessionResponse>> updateSession(
            @PathVariable String sessionId,
            @Valid @RequestBody EventSessionRequest request) {
        
        EventSessionResponse response = eventService.updateSession(sessionId, request);
        return ResponseEntity.ok(
                ResponseFactory.success("Session updated successfully", response)
        );
    }

    /**
     * Delete session by ID
     * DELETE /api/events/sessions/{sessionId}
     */
    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<BaseResponse<Void>> deleteSession(
            @PathVariable String sessionId) {
        
        eventService.deleteSession(sessionId);
        return ResponseEntity.ok(
                ResponseFactory.success("Session deleted successfully", null)
        );
    }
}
