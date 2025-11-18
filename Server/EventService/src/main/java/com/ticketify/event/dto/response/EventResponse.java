package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventResponse {

    private String id;
    private String title;
    private String description;
    private String categoryId;
    private String categoryName;
    private String venueId;
    private VenueInfo venue;
    private String organizerId;
    private OrganizerInfo organizer;
    private String mainImageUrl;
    private String confirmationMessage;
    private String status;
    private String cancellationReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime publishedAt;
    private Integer sessionsCount;
    private java.util.List<SessionInfo> upcomingSessions;
    private boolean featured;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VenueInfo {
        private String name;
        private String fullAddress;
        private String province;
        private String district;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrganizerInfo {
        private String organizerName;
        private String organizerLogoUrl;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionInfo {
        private String id;
        private String sessionName;
        private LocalDateTime startDatetime;
        private LocalDateTime endDatetime;
    }
}
