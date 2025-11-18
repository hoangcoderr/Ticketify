package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventDetailResponse {

    private String id;
    private String title;
    private String description;
    private CategoryInfo category;
    private VenueInfo venue;
    private OrganizerInfo organizer;
    private String mainImageUrl;
    private String confirmationMessage;
    private String status;
    private String cancellationReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime publishedAt;
    private java.util.List<ImageInfo> images;
    private java.util.List<SessionInfo> sessions;
    private boolean featured;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryInfo {
        private String id;
        private String name;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VenueInfo {
        private String id;
        private String name;
        private String venueName;
        private String fullAddress;
        private String province;
        private String district;
        private String ward;
        private String streetAddress;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrganizerInfo {
        private String id;
        private String organizerName;
        private String organizerDescription;
        private String organizerLogoUrl;
        private String contactEmail;
        private String contactPhone;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ImageInfo {
        private String id;
        private String imageUrl;
        private LocalDateTime uploadedAt;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionInfo {
        private String id;
        private String sessionName;
        private LocalDateTime startDatetime;
        private LocalDateTime endDatetime;
        private LocalDateTime saleStartDatetime;
        private LocalDateTime saleEndDatetime;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}