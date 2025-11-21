package com.ticketify.event.service;

import com.ticketify.event.dto.request.EventCancelRequest;
import com.ticketify.event.dto.request.EventImageRequest;
import com.ticketify.event.dto.request.EventRequest;
import com.ticketify.event.dto.request.EventSessionRequest;
import com.ticketify.event.dto.request.EventUpdateRequest;
import com.ticketify.event.dto.response.*;
import com.ticketify.event.entity.EventEntity;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface EventService {
    EventCreateResponse createEvent(EventRequest request, MultipartFile mainImageFile);    EventDetailResponse updateEvent(String id, EventUpdateRequest request);
    EventDetailResponse getEventById(String id);
    EventsListResponse listEvents(String categoryId, String venueId, String organizerId, 
                                 EventEntity.EventStatus status, String province, String district,
                                 Pageable pageable);
    void deleteEvent(String id);
    EventInfoResponse getEventInfoById(String id);
    // Status management methods
    EventStatusResponse submitForReview(String id);
    EventStatusResponse approveEvent(String id);
    EventStatusResponse rejectEvent(String id, String rejectionReason);
    EventStatusResponse publishEvent(String id);
    EventStatusResponse cancelEvent(String id, EventCancelRequest request);
    EventStatusResponse postponeEvent(String id);
    EventStatusResponse completeEvent(String id);
    
    // Image management methods
    EventImagesListResponse getEventImages(String eventId);
    List<EventImageResponse> addEventImages(String eventId, MultipartFile[] imageFiles);
    void deleteEventImage(String imageId);
    
    // Session management methods
    EventSessionsListResponse getEventSessions(String eventId);
    EventSessionResponse createEventSession(String eventId, EventSessionRequest request);
    EventSessionResponse getSessionById(String sessionId);
    EventSessionResponse updateSession(String sessionId, EventSessionRequest request);
    void deleteSession(String sessionId);
    
    // Search and filter methods
    EventsListResponse searchEvents(String q, String categoryId, String province, String district, 
                                   EventEntity.EventStatus status, String startDate, String endDate, 
                                   Pageable pageable);
    EventsListResponse getEventsByLocation(String province, String district, String ward, 
                                          Pageable pageable);
    EventsListResponse getEventsByOrganizer(String organizerId, Pageable pageable);
    EventsListResponse getEventsByCategory(String categoryId, Pageable pageable);
    
    // Location helpers
    ProvincesListResponse getProvinces();
    DistrictsListResponse getDistricts(String province);
    WardsListResponse getWards(String province, String district);

     EventsListResponse getTrendingEvents();

    EventsListResponse getFeaturedEvents();
    EventDetailResponse setEventFeatured(String eventId);
    EventDetailResponse removeEventFeatured(String eventId);
    
    EventsListResponse getWeekendEvents(int limit);
    EventsListResponse getLatestEvents(int limit);
    EventsListResponse getRandomEvents(String excludeId, int limit);
}
