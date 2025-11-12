package com.ticketify.event.controller;

import com.ticketify.event.dto.request.EventCancelRequest;
import com.ticketify.event.dto.request.RejectEventRequest;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.dto.response.EventDetailResponse;
import com.ticketify.event.dto.response.EventStatusResponse;
import com.ticketify.event.dto.response.ResponseFactory;
import com.ticketify.event.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventStatusController {

    private final EventService eventService;

    @PutMapping("/{eventId}/submit-for-review")
    public ResponseEntity<BaseResponse<EventStatusResponse>> submitForReview(@PathVariable String eventId) {
        EventStatusResponse response = eventService.submitForReview(eventId);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/approve")
    public ResponseEntity<BaseResponse<EventStatusResponse>> approveEvent(@PathVariable String eventId) {
        EventStatusResponse response = eventService.approveEvent(eventId);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/reject")
    public ResponseEntity<BaseResponse<EventStatusResponse>> rejectEvent(
            @PathVariable String eventId,
            @RequestBody(required = false) RejectEventRequest request) {
        String rejectionReason = (request != null && request.getRejectionReason() != null) 
            ? request.getRejectionReason() 
            : "Event rejected by admin";
        EventStatusResponse response = eventService.rejectEvent(eventId, rejectionReason);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/publish")
    public ResponseEntity<BaseResponse<EventStatusResponse>> publishEvent(@PathVariable String eventId) {
        EventStatusResponse response = eventService.publishEvent(eventId);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/cancel")
    public ResponseEntity<BaseResponse<EventStatusResponse>> cancelEvent(
            @PathVariable String eventId,
            @Valid @RequestBody EventCancelRequest request) {
        EventStatusResponse response = eventService.cancelEvent(eventId, request);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/postpone")
    public ResponseEntity<BaseResponse<EventStatusResponse>> postponeEvent(@PathVariable String eventId) {
        EventStatusResponse response = eventService.postponeEvent(eventId);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/complete")
    public ResponseEntity<BaseResponse<EventStatusResponse>> completeEvent(@PathVariable String eventId) {
        EventStatusResponse response = eventService.completeEvent(eventId);
        return ResponseFactory.ok(response);
    }

    @PutMapping("/{eventId}/feature")
    public ResponseEntity<BaseResponse<EventDetailResponse>> setFeatured(
            @PathVariable String eventId
    ) {
        EventDetailResponse response = eventService.setEventFeatured(eventId);
        return ResponseFactory.ok(response);
    }

    @DeleteMapping("/{eventId}/feature")
    public ResponseEntity<BaseResponse<EventDetailResponse>> removeFeatured(
            @PathVariable String eventId) {

        EventDetailResponse response = eventService.removeEventFeatured(eventId);
        return ResponseFactory.ok(response);
    }
}