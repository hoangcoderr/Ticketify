package com.ticketify.event.service.impl;

import com.ticketify.event.config.RabbitMQConfig;
import com.ticketify.event.constants.AppConstants;
import com.ticketify.event.dto.request.EventCancelRequest;
import com.ticketify.event.dto.request.EventImageRequest;
import com.ticketify.event.dto.request.EventRequest;
import com.ticketify.event.dto.request.EventSessionRequest;
import com.ticketify.event.dto.request.EventUpdateRequest;
import com.ticketify.event.dto.response.*;
import com.ticketify.event.entity.CategoryEntity;
import com.ticketify.event.entity.EventEntity;
import com.ticketify.event.entity.EventImageEntity;
import com.ticketify.event.entity.EventSessionEntity;
import com.ticketify.event.entity.OrganizerEntity;
import com.ticketify.event.entity.VenueEntity;
import com.ticketify.event.exception.*;
import com.ticketify.event.repository.*;
import com.ticketify.event.service.CategoryService;
import com.ticketify.event.service.EventService;
import com.ticketify.event.service.FileUploadService;
import com.ticketify.event.service.TrendingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;
import server.commonevents.events.evencommon.EventCancelledEvent;
import server.commonevents.events.evencommon.EventViewedEvent;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class EventServiceImpl implements EventService {

    private final EventRepository eventRepository;
    private final CategoryRepository categoryRepository;
    private final VenueRepository venueRepository;
    private final OrganizerRepository organizerRepository;
    private final EventImageRepository eventImageRepository;
    private final EventSessionRepository eventSessionRepository;
    private final RabbitTemplate rabbitTemplate;
    private final TrendingService trendingService;
    private final CategoryService categoryService;
    private final EventViewLogRepository eventViewLogRepository;

    private final FileUploadService fileUploadService;
    @Override
    public EventCreateResponse createEvent(EventRequest request, MultipartFile mainImageFile) {
        // Validate references exist
        validateReferences(request.getCategoryId(), request.getVenueId(), request.getOrganizerId());
        
        // Upload main image if provided (optional for draft events)
        String mainImageUrl = null;
        if (mainImageFile != null && !mainImageFile.isEmpty()) {
            mainImageUrl = fileUploadService.uploadFile(mainImageFile);
        }

        EventEntity event = new EventEntity();
        event.setId(generateEventId());
        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setCategoryId(request.getCategoryId());
        event.setVenueId(request.getVenueId());
        event.setOrganizerId(request.getOrganizerId());
        event.setMainImageUrl(mainImageUrl);
        event.setConfirmationMessage(request.getConfirmationMessage());
        // Always create as DRAFT
        event.setStatus(EventEntity.EventStatus.DRAFT);
        event.setFeatured(Boolean.TRUE.equals(request.getFeatured()));

        EventEntity savedEvent = eventRepository.save(event);

        return new EventCreateResponse(
                savedEvent.getId(),
                savedEvent.getTitle(),
                savedEvent.getStatus().name(),
                savedEvent.getCreatedAt()
        );
    }

    @Override
    public EventDetailResponse updateEvent(String id, EventUpdateRequest request) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));

        // Update only non-null fields
        if (request.getTitle() != null) {
            event.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            event.setDescription(request.getDescription());
        }
        if (request.getCategoryId() != null) {
            validateCategoryExists(request.getCategoryId());
            event.setCategoryId(request.getCategoryId());
        }
        if (request.getVenueId() != null) {
            validateVenueExists(request.getVenueId());
            event.setVenueId(request.getVenueId());
        }
        if (request.getOrganizerId() != null) {
            validateOrganizerExists(request.getOrganizerId());
            event.setOrganizerId(request.getOrganizerId());
        }
        if (request.getMainImageUrl() != null) {
            event.setMainImageUrl(request.getMainImageUrl());
        }
        if (request.getConfirmationMessage() != null) {
            event.setConfirmationMessage(request.getConfirmationMessage());
        }
        if (request.getFeatured() != null) {
            event.setFeatured(request.getFeatured());
        }
        // Status changes should only be done through dedicated endpoints
        // (submitForReview, approveEvent, rejectEvent, publishEvent, etc.)
        // Do not allow status changes through updateEvent
        if (request.getCancellationReason() != null) {
            event.setCancellationReason(request.getCancellationReason());
        }

        EventEntity savedEvent = eventRepository.save(event);
        return buildEventDetailResponse(savedEvent);
    }

    @Override
    @Transactional(readOnly = true)
    public EventDetailResponse getEventById(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));

        try {
            EventViewedEvent viewEvent = EventViewedEvent.builder()
                    .eventId(id)
                    .viewedAt(Instant.now())
                    .build();
            rabbitTemplate.convertAndSend(
                    RabbitMQConfig.EVENT_EXCHANGE_NAME,
                    RabbitMQConfig.EVENT_VIEWED_ROUTING_KEY,
                    viewEvent
            );
        } catch (Exception e) {
            log.error("Không thể gửi sự kiện event.viewed: {}", e.getMessage());
        }

        return buildEventDetailResponse(event);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse listEvents(String categoryId, String venueId, String organizerId,
                                        EventEntity.EventStatus status, String province, String district,
                                        Pageable pageable) {
        Page<EventEntity> eventPage = eventRepository.findEventsWithFilters(
                categoryId, venueId, organizerId, status, province, district, pageable);

        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        PaginationResponse pagination = new PaginationResponse(
                pageable.getPageNumber() + 1, // Convert to 1-based
                eventPage.getTotalPages(),
                (int) eventPage.getTotalElements()
        );

        return new EventsListResponse(events, pagination);
    }

    @Override
    public void deleteEvent(String id) {
        if (!eventRepository.existsById(id)) {
            throw new EventNotFoundException(id);
        }
        eventRepository.deleteById(id);
    }

    @Override
    public EventInfoResponse getEventInfoById(String id) {
        EventEntity eventEntity = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        return new EventInfoResponse(eventEntity.getId(), eventEntity.getTitle());
    }

    private String generateEventId() {
        String lastId = eventRepository.findLastEventId();
        if (lastId == null) {
            return "EVEN001";
        }
        String numberPart = lastId.substring(4); // Remove "EVEN" prefix
        int nextNumber = Integer.parseInt(numberPart) + 1;
        return String.format("EVEN%03d", nextNumber);
    }

    private void validateReferences(String categoryId, String venueId, String organizerId) {
        validateCategoryExists(categoryId);
        validateVenueExists(venueId);
        validateOrganizerExists(organizerId);
    }

    private void validateCategoryExists(String categoryId) {
        if (!categoryRepository.existsById(categoryId)) {
            throw new CategoryNotFoundException(categoryId);
        }
    }

    private void validateVenueExists(String venueId) {
        if (!venueRepository.existsById(venueId)) {
            throw new VenueNotFoundException(venueId);
        }
    }

    private void validateOrganizerExists(String organizerId) {
        if (!organizerRepository.existsById(organizerId)) {
            throw new OrganizerNotFoundException(organizerId);
        }
    }

    private EventResponse buildEventResponse(EventEntity event) {
        EventResponse response = new EventResponse();
        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setCategoryId(event.getCategoryId());
        response.setVenueId(event.getVenueId());
        response.setOrganizerId(event.getOrganizerId());
        response.setMainImageUrl(event.getMainImageUrl());
        response.setConfirmationMessage(event.getConfirmationMessage());
        response.setStatus(event.getStatus().name());
        response.setCancellationReason(event.getCancellationReason());
        response.setCreatedAt(event.getCreatedAt());
        response.setUpdatedAt(event.getUpdatedAt());
        response.setPublishedAt(event.getPublishedAt());
        response.setFeatured(event.isFeatured());

        // Get related entities for nested info
        CategoryEntity category = categoryRepository.findById(event.getCategoryId()).orElse(null);
        if (category != null) {
            response.setCategoryName(category.getName());
        }

        VenueEntity venue = venueRepository.findById(event.getVenueId()).orElse(null);
        if (venue != null) {
            response.setVenue(new EventResponse.VenueInfo(
                    venue.getVenueName(),
                    venue.getFullAddress(),
                    venue.getProvince(),
                    venue.getDistrict()
            ));
        }

        OrganizerEntity organizer = organizerRepository.findById(event.getOrganizerId()).orElse(null);
        if (organizer != null) {
            response.setOrganizer(new EventResponse.OrganizerInfo(
                    organizer.getOrganizerName()
            ));
        }

        // Set sessionsCount and upcomingSessions
        List<EventSessionEntity> sessions = eventSessionRepository.findByEventIdOrderByStartDatetimeAsc(event.getId());
        response.setSessionsCount(sessions.size());
        
        // Get upcoming sessions (sessions with startDatetime in the future)
        LocalDateTime now = LocalDateTime.now();
        List<EventResponse.SessionInfo> upcomingSessions = sessions.stream()
                .filter(session -> session.getStartDatetime().isAfter(now))
                .map(session -> new EventResponse.SessionInfo(
                        session.getId(),
                        session.getSessionName(),
                        session.getStartDatetime(),
                        session.getEndDatetime()
                ))
                .collect(Collectors.toList());
        response.setUpcomingSessions(upcomingSessions);

        return response;
    }

    private EventDetailResponse buildEventDetailResponse(EventEntity event) {
        EventDetailResponse response = new EventDetailResponse();
        response.setId(event.getId());
        response.setTitle(event.getTitle());
        response.setDescription(event.getDescription());
        response.setMainImageUrl(event.getMainImageUrl());
        response.setConfirmationMessage(event.getConfirmationMessage());
        response.setStatus(event.getStatus().name());
        response.setCancellationReason(event.getCancellationReason());
        response.setCreatedAt(event.getCreatedAt());
        response.setUpdatedAt(event.getUpdatedAt());
        response.setPublishedAt(event.getPublishedAt());
        response.setFeatured(event.isFeatured());

        // Get related entities for detailed info
        CategoryEntity category = categoryRepository.findById(event.getCategoryId()).orElse(null);
        if (category != null) {
            response.setCategory(new EventDetailResponse.CategoryInfo(
                    category.getId(),
                    category.getName()
            ));
        }

        VenueEntity venue = venueRepository.findById(event.getVenueId()).orElse(null);
        if (venue != null) {
            response.setVenue(new EventDetailResponse.VenueInfo(
                    venue.getId(),
                    venue.getVenueName(),
                    venue.getVenueName(),
                    venue.getFullAddress(),
                    venue.getProvince(),
                    venue.getDistrict(),
                    venue.getWard(),
                    venue.getStreetAddress()
            ));
        }

        // Luôn set organizer với ít nhất organizerId từ event
        // Nếu tìm thấy organizer entity thì lấy đầy đủ thông tin, nếu không thì chỉ set ID
        OrganizerEntity organizer = organizerRepository.findById(event.getOrganizerId()).orElse(null);
        if (organizer != null) {
            response.setOrganizer(new EventDetailResponse.OrganizerInfo(
                    organizer.getId(),
                    organizer.getOrganizerName(),
                    organizer.getOrganizerDescription(),
                    organizer.getContactEmail(),
                    organizer.getContactPhone()
            ));
        } else if (event.getOrganizerId() != null && !event.getOrganizerId().trim().isEmpty()) {
            // Nếu không tìm thấy organizer entity nhưng event có organizerId, 
            // vẫn set organizer với ID để PaymentService có thể sử dụng
            log.warn("Organizer entity not found for organizerId: {} in event: {}, but event has organizerId. Setting organizer with ID only.", 
                    event.getOrganizerId(), event.getId());
            response.setOrganizer(new EventDetailResponse.OrganizerInfo(
                    event.getOrganizerId(),
                    null, // organizerName
                    null, // organizerDescription
                    null, // contactEmail
                    null  // contactPhone
            ));
        }

        List<EventImageEntity> images = eventImageRepository.findByEventIdOrderByUploadedAtDesc(event.getId());
        List<EventDetailResponse.ImageInfo> imageInfos = images.stream()
                .map(img -> new EventDetailResponse.ImageInfo(
                        img.getId(),
                        img.getImageUrl(),
                        img.getUploadedAt()
                )).collect(Collectors.toList());
        response.setImages(imageInfos);


        List<EventSessionEntity> sessions = eventSessionRepository.findByEventIdOrderByStartDatetimeAsc(event.getId());
        List<EventDetailResponse.SessionInfo> sessionInfos = sessions.stream()
                .map(s -> new EventDetailResponse.SessionInfo(
                        s.getId(),
                        s.getSessionName(),
                        s.getStartDatetime(),
                        s.getEndDatetime(),
                        s.getSaleStartDatetime(),
                        s.getSaleEndDatetime(),
                        s.getCreatedAt(),
                        s.getUpdatedAt()
                )).collect(Collectors.toList());
        response.setSessions(sessionInfos);

        return response;
    }

    // Status management methods

    @Override
    public EventStatusResponse submitForReview(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        // Only DRAFT or REJECTED events can be submitted for review
        if (event.getStatus() != EventEntity.EventStatus.DRAFT && 
            event.getStatus() != EventEntity.EventStatus.REJECTED) {
            throw new InvalidEventStateException("Chỉ có thể gửi duyệt sự kiện ở trạng thái Nháp hoặc Đã từ chối.");
        }
        
        // Validate that event has required data before submission
        // Check if event has at least one session
        long sessionCount = eventSessionRepository.countByEventId(id);
        if (sessionCount == 0) {
            throw new InvalidEventStateException("Sự kiện phải có ít nhất một phiên trước khi gửi duyệt.");
        }
        
        // Check if event has main image
        if (event.getMainImageUrl() == null || event.getMainImageUrl().trim().isEmpty()) {
            throw new InvalidEventStateException("Sự kiện phải có ảnh đại diện trước khi gửi duyệt.");
        }
        
        event.setStatus(EventEntity.EventStatus.PENDING_REVIEW);
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                null,
                null,
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventStatusResponse approveEvent(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        // Only PENDING_REVIEW events can be approved
        if (event.getStatus() != EventEntity.EventStatus.PENDING_REVIEW) {
            throw new RuntimeException("Only PENDING_REVIEW events can be approved");
        }
        
        // Approve = publish the event
        event.setStatus(EventEntity.EventStatus.PUBLISHED);
        event.setPublishedAt(LocalDateTime.now());
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                savedEvent.getPublishedAt(),
                null,
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventStatusResponse rejectEvent(String id, String rejectionReason) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        // Only PENDING_REVIEW events can be rejected
        if (event.getStatus() != EventEntity.EventStatus.PENDING_REVIEW) {
            throw new RuntimeException("Only PENDING_REVIEW events can be rejected");
        }
        
        event.setStatus(EventEntity.EventStatus.REJECTED);
        // Store rejection reason in cancellation_reason field (reusing existing field)
        event.setCancellationReason(rejectionReason);
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                null,
                savedEvent.getCancellationReason(),
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventStatusResponse publishEvent(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        if (event.getStatus() == EventEntity.EventStatus.PUBLISHED) {
            throw new EventAlreadyPublishedException("Event is already published");
        }
        
        event.setStatus(EventEntity.EventStatus.PUBLISHED);
        event.setPublishedAt(LocalDateTime.now());
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                savedEvent.getPublishedAt(),
                null,
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventStatusResponse cancelEvent(String id, EventCancelRequest request) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        if (event.getStatus() == EventEntity.EventStatus.CANCELLED) {
            throw new RuntimeException("Event is already cancelled");
        }
        
        event.setStatus(EventEntity.EventStatus.CANCELLED);
        event.setCancellationReason(request.getCancellationReason());
        
        EventEntity savedEvent = eventRepository.save(event);
        EventCancelledEvent eventPayload = EventCancelledEvent.builder()
                .eventId(savedEvent.getId())
                .eventName(savedEvent.getTitle())
                .reason(savedEvent.getCancellationReason())
                .build();

        // Gửi sự kiện sau khi DB commit
        publishEventAfterCommit("event.cancelled", eventPayload);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                null,
                savedEvent.getCancellationReason(),
                savedEvent.getUpdatedAt()
        );
    }
    private void publishEventAfterCommit(String routingKey, Object event) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                try {
                    String exchange = RabbitMQConfig.EVENT_EXCHANGE_NAME;
                    log.info("Transaction commited. Publishing event [{}] to exchange [{}]: {}",
                            routingKey, exchange, event);
                    rabbitTemplate.convertAndSend(exchange, routingKey, event);
                } catch (Exception e) {
                    log.error("LỖI: Không thể gửi sự kiện {} sau khi commit: {}",
                            routingKey, e.getMessage());
                }
            }
        });
    }

    @Override
    public EventStatusResponse postponeEvent(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        if (event.getStatus() == EventEntity.EventStatus.POSTPONED) {
            throw new RuntimeException("Event is already postponed");
        }
        
        event.setStatus(EventEntity.EventStatus.POSTPONED);
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                null,
                null,
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventStatusResponse completeEvent(String id) {
        EventEntity event = eventRepository.findById(id)
                .orElseThrow(() -> new EventNotFoundException(id));
        
        if (event.getStatus() == EventEntity.EventStatus.COMPLETED) {
            throw new RuntimeException("Event is already completed");
        }
        
        event.setStatus(EventEntity.EventStatus.COMPLETED);
        
        EventEntity savedEvent = eventRepository.save(event);
        
        return new EventStatusResponse(
                savedEvent.getId(),
                savedEvent.getStatus().name(),
                null,
                null,
                savedEvent.getUpdatedAt()
        );
    }

    @Override
    public EventImagesListResponse getEventImages(String eventId) {
        // Validate event exists
        if (!eventRepository.existsById(eventId)) {
            throw new EventNotFoundException(eventId);
        }

        List<EventImageEntity> images = eventImageRepository.findByEventIdOrderByUploadedAtDesc(eventId);
        List<EventImageResponse> imageResponses = images.stream()
                .map(image -> new EventImageResponse(
                        image.getId(),
                        image.getEventId(),
                        image.getImageUrl(),
                        image.getUploadedAt()
                ))
                .toList();

        return new EventImagesListResponse(imageResponses);
    }

    @Override
    @Transactional
    public List<EventImageResponse> addEventImages(String eventId, MultipartFile[] imageFiles) {
        // Kiểm tra event tồn tại (nên giữ lại)
        if (!eventRepository.existsById(eventId)) {
            throw new EventNotFoundException(eventId);
        }
        if (imageFiles == null || imageFiles.length == 0) {
            log.warn("Không có file nào được chọn để upload cho eventId: {}", eventId);
            return new ArrayList<>(); // Trả về danh sách rỗng
        }
        List<EventImageResponse> savedImagesList = new ArrayList<>();
        for (MultipartFile file : imageFiles) {
            if (file.isEmpty()) {
                log.warn("Bỏ qua một file rỗng trong mảng upload.");
                continue; // Bỏ qua file rỗng và tiếp tục
            }

            try {
                String imageUrl = fileUploadService.uploadFile(file);
                EventImageEntity imageEntity = new EventImageEntity();
                imageEntity.setId(generateImageId());
                imageEntity.setEventId(eventId);
                imageEntity.setImageUrl(imageUrl);
                EventImageEntity savedImage = eventImageRepository.save(imageEntity);
                savedImagesList.add(new EventImageResponse(
                        savedImage.getId(),
                        savedImage.getEventId(),
                        savedImage.getImageUrl(),
                        savedImage.getUploadedAt()
                ));

            } catch (Exception e) {
                log.error("Upload thất bại cho file: {} (EventID: {}). Lỗi: {}",
                        file.getOriginalFilename(), eventId, e.getMessage());
            }
        }
        return savedImagesList;
    }

    @Override
    public void deleteEventImage(String imageId) {
        EventImageEntity image = eventImageRepository.findById(imageId)
                .orElseThrow(() -> new EventImageNotFoundException(imageId));

        // Delete physical file from Cloudinary first
        try {
            fileUploadService.deleteFile(image.getImageUrl());
        } catch (Exception e) {
            log.warn("Failed to delete file from storage, but continuing to delete DB record. URL: {}, Error: {}", 
                image.getImageUrl(), e.getMessage());
        }

        // Delete from database
        eventImageRepository.delete(image);
    }

    private String generateImageId() {
        String lastId = eventImageRepository.findLastImageId();
        int nextNumber = 1;
        if (lastId != null && lastId.startsWith("IMG")) {
            String numberPart = lastId.substring(3);
            nextNumber = Integer.parseInt(numberPart) + 1;
        }
        return String.format("IMG%03d", nextNumber);
    }

    // Session management methods
    @Override
    public EventSessionsListResponse getEventSessions(String eventId) {
       EventEntity eventEntity = eventRepository.findById(eventId).orElseThrow(() -> new EventNotFoundException(eventId));
       String eventTitle = eventEntity.getTitle();
    List<EventSessionEntity> sessions = eventSessionRepository.findByEventIdOrderByStartDatetimeAsc(eventId);
    List<EventSessionResponse> sessionResponses = sessions.stream()
        .map(session -> new EventSessionResponse(
            session.getId(),
            session.getEventId(), eventTitle,
            session.getSessionName(),
            session.getStartDatetime(),
            session.getEndDatetime(),
            session.getSaleStartDatetime(),
            session.getSaleEndDatetime(),
            session.getCreatedAt(),
            session.getUpdatedAt()
        ))
        .toList();

        return new EventSessionsListResponse(sessionResponses);
    }

    @Override
    public EventSessionResponse createEventSession(String eventId, EventSessionRequest request) {

        EventEntity eventEntity = eventRepository.findById(eventId).orElseThrow(() -> new EventNotFoundException(eventId));


        // Validate datetime logic (pass event status to allow past dates for draft events)
        validateSessionDates(request, eventEntity.getStatus());

        // Check for conflicting sessions
        if (eventSessionRepository.existsSessionInDateRange(eventId, 
                request.getStartDatetime(), request.getEndDatetime())) {
            throw new SessionTimeConflictException("Session time conflicts with existing session");
        }

    // Generate new session ID (SESS###) and use it as the DB primary key
    String nextSessionId = generateSessionId();

    // Create new session entity
    EventSessionEntity sessionEntity = new EventSessionEntity();
    sessionEntity.setId(nextSessionId);
        sessionEntity.setEventId(eventId);
        sessionEntity.setSessionName(request.getSessionName());
        sessionEntity.setEventName(eventEntity.getTitle());
        sessionEntity.setStartDatetime(request.getStartDatetime());
        sessionEntity.setEndDatetime(request.getEndDatetime());
        sessionEntity.setSaleStartDatetime(request.getSaleStartDatetime());
        sessionEntity.setSaleEndDatetime(request.getSaleEndDatetime());

    EventSessionEntity savedSession = eventSessionRepository.save(sessionEntity);

        updateEventLastSessionEnd(eventId);

    return new EventSessionResponse(
        savedSession.getId(),
        savedSession.getEventId(), savedSession.getEventName(),
        savedSession.getSessionName(),
        savedSession.getStartDatetime(),
        savedSession.getEndDatetime(),
        savedSession.getSaleStartDatetime(),
        savedSession.getSaleEndDatetime(),
        savedSession.getCreatedAt(),
        savedSession.getUpdatedAt()
    );
    }

    private void updateEventLastSessionEnd(String eventId) {
        EventEntity event = eventRepository.findById(eventId)
                .orElse(null); // Không ném lỗi nếu event lỡ bị xóa
        if (event == null) return;

        // Tìm ngày kết thúc session xa nhất
        LocalDateTime maxEndDate = eventSessionRepository.findMaxEndDatetimeByEventId(eventId);

        event.setLastSessionEnd(maxEndDate);
        eventRepository.save(event);
    }

    @Override
    public EventSessionResponse getSessionById(String sessionId) {
    EventSessionEntity session = eventSessionRepository.findById(sessionId)
        .orElseThrow(() -> new SessionNotFoundException(sessionId));

    return new EventSessionResponse(
        session.getId(),
        session.getEventId(), session.getEventName(),
        session.getSessionName(),
        session.getStartDatetime(),
        session.getEndDatetime(),
        session.getSaleStartDatetime(),
        session.getSaleEndDatetime(),
        session.getCreatedAt(),
        session.getUpdatedAt()
    );
    }

    @Override
    public EventSessionResponse updateSession(String sessionId, EventSessionRequest request) {
    EventSessionEntity session = eventSessionRepository.findById(sessionId)
        .orElseThrow(() -> new SessionNotFoundException(sessionId));

        // Validate datetime logic (pass event status to allow past dates for draft events)
        EventEntity event = eventRepository.findById(session.getEventId()).orElse(null);
        EventEntity.EventStatus eventStatus = event != null ? event.getStatus() : EventEntity.EventStatus.DRAFT;
        validateSessionDates(request, eventStatus);

        // Update session data
        session.setSessionName(request.getSessionName());
        session.setStartDatetime(request.getStartDatetime());
        session.setEndDatetime(request.getEndDatetime());
        session.setSaleStartDatetime(request.getSaleStartDatetime());
        session.setSaleEndDatetime(request.getSaleEndDatetime());

    EventSessionEntity savedSession = eventSessionRepository.save(session);

    return new EventSessionResponse(
        savedSession.getId(),
        savedSession.getEventId(), savedSession.getEventName(),
        savedSession.getSessionName(),
        savedSession.getStartDatetime(),
        savedSession.getEndDatetime(),
        savedSession.getSaleStartDatetime(),
        savedSession.getSaleEndDatetime(),
        savedSession.getCreatedAt(),
        savedSession.getUpdatedAt()
    );
    }

    @Override
    public void deleteSession(String sessionId) {
    EventSessionEntity session = eventSessionRepository.findById(sessionId)
        .orElseThrow(() -> new SessionNotFoundException(sessionId));

    eventSessionRepository.delete(session);
    }

    private String generateSessionId() {
        String lastId = eventSessionRepository.findLastSessionId();
        int nextNumber = 1;
        if (lastId != null && lastId.startsWith("SESS")) {
            String numberPart = lastId.substring(4);
            nextNumber = Integer.parseInt(numberPart) + 1;
        }
        return String.format("SESS%03d", nextNumber);
    }

    private void validateSessionDates(EventSessionRequest request, EventEntity.EventStatus eventStatus) {
        LocalDateTime now = LocalDateTime.now();
        
        // Start datetime must be before end datetime
        if (request.getStartDatetime().isAfter(request.getEndDatetime())) {
            throw new InvalidSessionTimeException("Start datetime must be before end datetime");
        }
        
        // Sale start must be before sale end
        if (request.getSaleStartDatetime().isAfter(request.getSaleEndDatetime())) {
            throw new InvalidSalePeriodException("Sale start datetime must be before sale end datetime");
        }
        
        // Sale should end before or at session start
        if (request.getSaleEndDatetime().isAfter(request.getStartDatetime())) {
            throw new InvalidSalePeriodException("Sale end datetime should be before session start");
        }
        
        // Sale dates should be in the future (only enforce for non-draft events)
        // For DRAFT, REJECTED, or PENDING_REVIEW events, allow past dates since event isn't published yet
        if (eventStatus != EventEntity.EventStatus.DRAFT && 
            eventStatus != EventEntity.EventStatus.REJECTED && 
            eventStatus != EventEntity.EventStatus.PENDING_REVIEW &&
            request.getSaleStartDatetime().isBefore(now)) {
            throw new InvalidSalePeriodException("Sale start datetime must be in the future");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse searchEvents(String q, String categoryId, String province, String district,
                                           EventEntity.EventStatus status, String startDate, String endDate,
                                           Pageable pageable) {
        log.info("searchEvents called with: q={}, categoryId={}, province={}, district={}, status={}, startDate={}, endDate={}",
                q, categoryId, province, district, status, startDate, endDate);
        
        LocalDateTime startDateTime = null;
        LocalDateTime endDateTime = null;

        // 1. Parse Date Strings
        if (startDate != null && !startDate.trim().isEmpty()) {
            try {
                startDateTime = LocalDateTime.parse(startDate + "T00:00:00");
            } catch (Exception e) {
                throw new RuntimeException("Invalid startDate format. Use YYYY-MM-DD");
            }
        }

        if (endDate != null && !endDate.trim().isEmpty()) {
            try {
                endDateTime = LocalDateTime.parse(endDate + "T23:59:59");
            } catch (Exception e) {
                throw new RuntimeException("Invalid endDate format. Use YYYY-MM-DD");
            }
        }

        // 2. Khởi tạo Specification
        Specification<EventEntity> spec = Specification.where(null);

        // --- LOGIC TÌM KIẾM TỪ KHÓA (q) ---
        if (q != null && !q.trim().isEmpty()) {
            String keyword = "%" + q.trim().toLowerCase() + "%";
            spec = spec.and((root, query, cb) ->
                    cb.or(
                            cb.like(cb.lower(root.get("title")), keyword),
                            cb.like(cb.lower(root.get("description")), keyword)
                    )
            );
        }

        // --- LOGIC CATEGORY (BAO GỒM MỤC KHÁC) ---
        if (categoryId != null && !categoryId.trim().isEmpty()) {
            log.info("Filtering by categoryId: {}", categoryId);
            if ("khac".equalsIgnoreCase(categoryId)) {
                // a. Logic mục Khác: Lấy danh sách ID của các mục chính (Âm nhạc, Thể thao...)
                List<String> mainCategoryIds = categoryService.findIdsByNames(AppConstants.MAIN_CATEGORY_NAMES);
                log.info("Main category IDs for 'khac' filter: {}", mainCategoryIds);

                // b. Query: categoryId NOT IN (...)
                if (!mainCategoryIds.isEmpty()) {
                    spec = spec.and((root, query, cb) ->
                            root.get("categoryId").in(mainCategoryIds).not()
                    );
                }
            } else {
                // c. Logic thường: Tìm theo ID cụ thể
                log.info("Filtering by specific categoryId: {}", categoryId);
                spec = spec.and((root, query, cb) ->
                        cb.equal(root.get("categoryId"), categoryId)
                );
            }
        } else {
            log.warn("categoryId is null or empty - no category filter applied!");
        }

        // --- FILTER THEO LOCATION (Province/District) ---
        // Province và District nằm trong VenueEntity, cần tìm venue IDs trước
        if ((province != null && !province.isEmpty()) || (district != null && !district.isEmpty())) {
            // Tìm tất cả venue IDs phù hợp với province/district
            List<String> venueIds = venueRepository.findVenueIdsByLocation(province, district);
            
            if (venueIds.isEmpty()) {
                // Không có venue nào phù hợp -> không có event nào
                log.info("No venues found for province={}, district={}", province, district);
                // Thêm điều kiện luôn false để trả về empty result
                spec = spec.and((root, query, cb) -> cb.equal(root.get("id"), "IMPOSSIBLE_ID"));
            } else {
                log.info("Found {} venues for province={}, district={}", venueIds.size(), province, district);
                // Filter events có venueId trong danh sách
                spec = spec.and((root, query, cb) -> root.get("venueId").in(venueIds));
            }
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }

        // --- FILTER THEO NGÀY ---
        if (startDateTime != null) {
            LocalDateTime finalStart = startDateTime;

            spec = spec.and((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("lastSessionEnd"), finalStart));
        }

        if (endDateTime != null) {
            LocalDateTime finalEnd = endDateTime;
            spec = spec.and((root, query, cb) -> cb.lessThanOrEqualTo(root.get("lastSessionEnd"), finalEnd));
        }


        Page<EventEntity> eventPage = eventRepository.findAll(spec, pageable);

        // 4. Mapping dữ liệu trả về
        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse) 
                .collect(Collectors.toList());

        PaginationResponse pagination = new PaginationResponse(
                pageable.getPageNumber() + 1,
                eventPage.getTotalPages(),
                (int) eventPage.getTotalElements()
        );

        return new EventsListResponse(events, pagination);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getEventsByLocation(String province, String district, String ward,
                                                 Pageable pageable) {
        Page<EventEntity> eventPage = eventRepository.findEventsByLocation(province, district, ward, pageable);

        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        PaginationResponse pagination = new PaginationResponse(
                pageable.getPageNumber() + 1,
                eventPage.getTotalPages(),
                (int) eventPage.getTotalElements()
        );

        return new EventsListResponse(events, pagination);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getEventsByOrganizer(String organizerId, Pageable pageable) {
        // Validate organizer exists
        if (!organizerRepository.existsById(organizerId)) {
            throw new OrganizerNotFoundException(organizerId);
        }

        Page<EventEntity> eventPage = eventRepository.findByOrganizerId(organizerId, pageable);

        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        PaginationResponse pagination = new PaginationResponse(
                pageable.getPageNumber() + 1,
                eventPage.getTotalPages(),
                (int) eventPage.getTotalElements()
        );

        return new EventsListResponse(events, pagination);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getEventsByCategory(String categoryId, Pageable pageable) {
        // Validate category exists
        if (!categoryRepository.existsById(categoryId)) {
            throw new CategoryNotFoundException(categoryId);
        }

        Page<EventEntity> eventPage = eventRepository.findByCategoryId(categoryId, pageable);

        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        PaginationResponse pagination = new PaginationResponse(
                pageable.getPageNumber() + 1,
                eventPage.getTotalPages(),
                (int) eventPage.getTotalElements()
        );

        return new EventsListResponse(events, pagination);
    }

    // Location helpers methods
    @Override
    @Transactional(readOnly = true)
    public ProvincesListResponse getProvinces() {
        List<Object[]> results = venueRepository.findProvincesWithEventCounts();
        
        List<ProvinceResponse> provinces = results.stream()
                .map(row -> new ProvinceResponse(
                        (String) row[0],  // name
                        ((Number) row[1]).longValue()  // eventsCount
                ))
                .collect(Collectors.toList());
        
        return new ProvincesListResponse(provinces);
    }

    @Override
    @Transactional(readOnly = true)
    public DistrictsListResponse getDistricts(String province) {
        List<Object[]> results = venueRepository.findDistrictsWithEventCounts(province);
        
        List<DistrictResponse> districts = results.stream()
                .map(row -> new DistrictResponse(
                        (String) row[0],  // name
                        (String) row[1],  // province
                        ((Number) row[2]).longValue()  // eventsCount
                ))
                .collect(Collectors.toList());
        
        return new DistrictsListResponse(districts);
    }

    @Override
    @Transactional(readOnly = true)
    public WardsListResponse getWards(String province, String district) {
        List<Object[]> results = venueRepository.findWardsWithVenueCounts(province, district);
        
        List<WardResponse> wards = results.stream()
                .map(row -> new WardResponse(
                        (String) row[0],  // name
                        (String) row[1],  // district
                        (String) row[2],  // province
                        ((Number) row[3]).longValue()  // venuesCount
                ))
                .collect(Collectors.toList());
        
        return new WardsListResponse(wards);
    }




    @Override
    @Transactional
    public EventDetailResponse setEventFeatured(String eventId) {
        EventEntity event = eventRepository.findById(eventId)
                .orElseThrow(() -> new EventNotFoundException(eventId));
        if (event.getStatus() != EventEntity.EventStatus.PUBLISHED) {
            throw new RuntimeException("Chỉ có thể đánh dấu Đặc biệt cho sự kiện đã Đăng bán (PUBLISHED).");
        }
        log.info("Đánh dấu sự kiện {} là Đặc biệt.", eventId);
        event.setFeatured(true);
        EventEntity savedEvent = eventRepository.save(event);
        return buildEventDetailResponse(savedEvent);
    }

    @Override
    @Transactional
    public EventDetailResponse removeEventFeatured(String eventId) {
        EventEntity event = eventRepository.findById(eventId)
                .orElseThrow(() -> new EventNotFoundException(eventId));
        log.info("Gỡ đánh dấu Đặc biệt cho sự kiện {}.", eventId);
        event.setFeatured(false);
        EventEntity savedEvent = eventRepository.save(event);
        return buildEventDetailResponse(savedEvent);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getWeekendEvents(int limit) {
        log.info("Đang lấy danh sách sự kiện cuối tuần...");
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfWeekend;
        LocalDateTime endOfWeekend;
        int dayOfWeek = now.getDayOfWeek().getValue();
        if (dayOfWeek < 6) {
            // Nếu đang là thứ 2-6, lấy cuối tuần này (Thứ 7 và CN)
            startOfWeekend = now.plusDays(6 - dayOfWeek).withHour(0).withMinute(0).withSecond(0);
            endOfWeekend = startOfWeekend.plusDays(1).withHour(23).withMinute(59).withSecond(59);
        } else if (dayOfWeek == 6) {
            // Nếu đang là thứ 7, lấy hôm nay và ngày mai
            startOfWeekend = now.withHour(0).withMinute(0).withSecond(0);
            endOfWeekend = now.plusDays(1).withHour(23).withMinute(59).withSecond(59);
        } else {
            // Nếu đang là Chủ nhật, lấy hôm nay
            startOfWeekend = now.withHour(0).withMinute(0).withSecond(0);
            endOfWeekend = now.withHour(23).withMinute(59).withSecond(59);
        }
        log.info("Tìm sự kiện từ {} đến {}", startOfWeekend, endOfWeekend);
        // Tìm events có session trong khoảng thời gian cuối tuần
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Order.asc("lastSessionEnd")));
        // Tìm events có lastSessionEnd trong khoảng cuối tuần và status = PUBLISHED
        List<EventEntity> weekendEvents = eventRepository.findByStatusAndLastSessionEndBetween(
                EventEntity.EventStatus.PUBLISHED,
                startOfWeekend,
                endOfWeekend,
                pageable
        );
        List<EventResponse> events = weekendEvents.stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());
        log.info("Tìm thấy {} sự kiện cuối tuần", events.size());
        return new EventsListResponse(events, null);
    }
    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getTrendingEvents() {
        log.debug("Đang lấy Top Trending từ cache");

        List<String> trendingEventIds = trendingService.getCachedTrendingEventIds();
        if (trendingEventIds == null || trendingEventIds.isEmpty()) {
            log.debug("Cache rỗng, fallback về sự kiện mới nhất");
            // Fallback: Lấy 10 sự kiện PUBLISHED mới nhất theo createdAt
            Pageable pageable = PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "createdAt"));
            Page<EventEntity> fallbackEvents = eventRepository.findByStatus(EventEntity.EventStatus.PUBLISHED, pageable);
            
            List<EventResponse> responses = fallbackEvents.getContent().stream()
                    .map(this::buildEventResponse)
                    .collect(Collectors.toList());
            
            return new EventsListResponse(responses, null);
        }

        List<EventEntity> events = eventRepository.findAllById(trendingEventIds);

        Map<String, EventEntity> eventMap = events.stream()
                .collect(Collectors.toMap(EventEntity::getId, e -> e));

        List<EventResponse> sortedEvents = trendingEventIds.stream()
                .map(eventMap::get)
                .filter(Objects::nonNull)
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        return new EventsListResponse(sortedEvents, null);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getFeaturedEvents() {
        log.info("Đang lấy danh sách Sự kiện Đặc biệt (Featured Events)...");

        int limit = 10;
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Order.desc("publishedAt")));

        List<EventEntity> featuredEvents = eventRepository.findByIsFeaturedTrueAndStatus(
                EventEntity.EventStatus.PUBLISHED,
                pageable
        );
        List<EventResponse> events = featuredEvents.stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());

        return new EventsListResponse(events, null);
    }


    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getLatestEvents(int limit) {
        log.info("Lấy {} sự kiện mới nhất", limit);
        Pageable pageable = PageRequest.of(0, limit, Sort.by(Sort.Order.desc("createdAt")));
        Page<EventEntity> eventPage = eventRepository.findByStatus(EventEntity.EventStatus.PUBLISHED, pageable);
        
        List<EventResponse> events = eventPage.getContent().stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());
        
        log.info("Tìm thấy {} sự kiện mới nhất", events.size());
        return new EventsListResponse(events, null);
    }

    @Override
    @Transactional(readOnly = true)
    public EventsListResponse getRandomEvents(String excludeId, int limit) {
        log.info("Lấy {} sự kiện ngẫu nhiên, loại trừ: {}", limit, excludeId);

        List<EventEntity> allEvents = eventRepository.findByStatus(
                EventEntity.EventStatus.PUBLISHED, 
                PageRequest.of(0, 100, Sort.by(Sort.Order.desc("createdAt")))
        ).getContent();

        if (excludeId != null && !excludeId.isEmpty()) {
            allEvents = allEvents.stream()
                    .filter(e -> !e.getId().equals(excludeId))
                    .collect(Collectors.toList());
        }
        Collections.shuffle(allEvents);
        List<EventEntity> randomEvents = allEvents.stream()
                .limit(limit)
                .toList();
        List<EventResponse> events = randomEvents.stream()
                .map(this::buildEventResponse)
                .collect(Collectors.toList());
        
        log.info("Tìm thấy {} sự kiện ngẫu nhiên", events.size());
        return new EventsListResponse(events, null);
    }
}
