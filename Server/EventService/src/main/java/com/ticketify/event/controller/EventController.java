package com.ticketify.event.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ticketify.event.dto.request.EventRequest;
import com.ticketify.event.dto.request.EventUpdateRequest;
import com.ticketify.event.dto.response.*;
import com.ticketify.event.entity.EventEntity;
import com.ticketify.event.service.EventService;
import com.ticketify.event.service.CategoryService;
import jakarta.validation.Valid;
import jakarta.ws.rs.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
@Slf4j
public class EventController {

    private final EventService eventService;
    private final CategoryService categoryService;

    private String resolveCategoryId(String categoryIdentifier) {
        if (categoryIdentifier == null || categoryIdentifier.trim().isEmpty()) {
            return null;
        }

        if ("khac".equalsIgnoreCase(categoryIdentifier)) {
            return "khac";
        }
        if (categoryIdentifier.length() > 30) {
            return categoryIdentifier;
        }
        log.info("searchEvents called with: categoryId={} (before resolution)", categoryIdentifier);
        String foundId = categoryService.findIdBySlugOrName(categoryIdentifier);
        log.info("searchEvents called with: categoryId={} (after resolution)", foundId != null ? foundId : categoryIdentifier);
        return foundId != null ? foundId : categoryIdentifier;
    }

    @GetMapping   ("/getById/{eventId}")
    public ResponseEntity<BaseResponse<EventInfoResponse>> getById(@PathVariable String eventId) {
        return ResponseFactory.ok(eventService.getEventInfoById(eventId));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<EventsListResponse>> getEvents(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String venueId,
            @RequestParam(required = false) String organizerId,
            @RequestParam(required = false) EventEntity.EventStatus status,
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String district,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (limit > 100) limit = 100; // Cap limit at 100
        
        Pageable pageable = PageRequest.of(page - 1, limit); // Convert to 0-based page
        
        EventsListResponse events = eventService.listEvents(
                categoryId, venueId, organizerId, status, province, district, pageable);
        
        return ResponseFactory.ok(events);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BaseResponse<EventCreateResponse>> createEvent(
            @RequestParam("eventData") String eventDataJson,
            @RequestPart(value = "mainImage", required = false) MultipartFile mainImageFile
    ) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule()); // Nếu dùng LocalDateTime
            EventRequest request = mapper.readValue(eventDataJson, EventRequest.class);

            // Validate manually nếu cần
            EventCreateResponse event = eventService.createEvent(request, mainImageFile);
            return ResponseFactory.ok(event);
        } catch (JsonProcessingException e) {
            throw new BadRequestException("Invalid JSON format: " + e.getMessage());
        }
    }

    @GetMapping("/{eventId}")
    public ResponseEntity<BaseResponse<EventDetailResponse>> getEvent(@PathVariable String eventId) {
        EventDetailResponse event = eventService.getEventById(eventId);
        return ResponseFactory.ok(event);
    }

    @PutMapping("/{eventId}")
    public ResponseEntity<BaseResponse<EventDetailResponse>> updateEvent(
            @PathVariable String eventId, 
            @Valid @RequestBody EventUpdateRequest request) {
        EventDetailResponse event = eventService.updateEvent(eventId, request);
        return ResponseFactory.ok(event);
    }

    @DeleteMapping("/{eventId}")
    public ResponseEntity<BaseResponse<Object>> deleteEvent(@PathVariable String eventId) {
        eventService.deleteEvent(eventId);
        return ResponseFactory.ok(null);
    }

    // Search and filter endpoints
    
    /**
     * Search events with keyword and filters
     * GET /api/events/search
     */
    @GetMapping("/search")
    public ResponseEntity<BaseResponse<EventsListResponse>> searchEvents(
            @RequestParam(required = false) String q,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "categoryId", required = false) String categoryId,
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) EventEntity.EventStatus status,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (limit > 100) limit = 100;
        
        // Ưu tiên categoryId (từ frontend API call) trước, sau đó mới đến category (từ URL trực tiếp)
        String categoryIdentifier = categoryId != null ? categoryId : category;
        String resolvedCategoryId = resolveCategoryId(categoryIdentifier);
        
        log.info("searchEvents - Input: q={}, category={}, categoryId={} | Resolved: categoryIdentifier={}, resolvedCategoryId={}",
                q, category, categoryId, categoryIdentifier, resolvedCategoryId);
        
        Pageable pageable = PageRequest.of(page - 1, limit);
        
        EventsListResponse events = eventService.searchEvents(
                q, resolvedCategoryId, province, district, status, startDate, endDate, pageable);
        
        return ResponseFactory.ok(events);
    }

    /**
     * Get events by location
     * GET /api/events/by-location
     */
    @GetMapping("/by-location")
    public ResponseEntity<BaseResponse<EventsListResponse>> getEventsByLocation(
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String ward,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (limit > 100) limit = 100;
        
        Pageable pageable = PageRequest.of(page - 1, limit);
        
        EventsListResponse events = eventService.getEventsByLocation(province, district, ward, pageable);
        
        return ResponseFactory.ok(events);
    }

    /**
     * Get events by organizer
     * GET /api/events/by-organizer/{organizerId}
     */
    @GetMapping("/by-organizer/{organizerId}")
    public ResponseEntity<BaseResponse<EventsListResponse>> getEventsByOrganizer(
            @PathVariable String organizerId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (limit > 100) limit = 100;
        
        Pageable pageable = PageRequest.of(page - 1, limit);
        
        EventsListResponse events = eventService.getEventsByOrganizer(organizerId, pageable);
        
        return ResponseFactory.ok(events);
    }

    /**
     * Get events by category
     * GET /api/events/by-category/{categoryId}
     */
    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<BaseResponse<EventsListResponse>> getEventsByCategory(
            @PathVariable String categoryId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        
        if (limit > 100) limit = 100;
        
        Pageable pageable = PageRequest.of(page - 1, limit);
        
        EventsListResponse events = eventService.getEventsByCategory(categoryId, pageable);
        
        return ResponseFactory.ok(events);
    }

    @GetMapping("/trending")
    public ResponseEntity<BaseResponse<EventsListResponse>> getTrendingEvents() {
        EventsListResponse events = eventService.getTrendingEvents();
        return ResponseFactory.ok(events);
    }

    @GetMapping("/featured")
    public ResponseEntity<BaseResponse<EventsListResponse>> getFeaturedEvents() {
        EventsListResponse events = eventService.getFeaturedEvents();
        return ResponseFactory.ok(events);
    }

    /**
     * Get events happening this weekend
     * GET /api/events/weekend
     */
    @GetMapping("/weekend")
    public ResponseEntity<BaseResponse<EventsListResponse>> getWeekendEvents(
            @RequestParam(defaultValue = "10") int limit) {
        if (limit > 100) limit = 100;
        EventsListResponse events = eventService.getWeekendEvents(limit);
        return ResponseFactory.ok(events);
    }
}
