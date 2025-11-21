package server.paymentservice.dto.external;

import lombok.Data;

/**
 * DTO cho response từ EventService GET /api/events/{eventId}
 */
@Data
public class EventDto {
    private String id;
    private String title;
    private OrganizerInfo organizer;
    private String status; // DRAFT, PUBLISHED, COMPLETED, CANCELLED
    
    /**
     * Helper method để lấy organizerId từ nested organizer object
     */
    public String getOrganizerId() {
        return organizer != null ? organizer.getId() : null;
    }
    
    @Data
    public static class OrganizerInfo {
        private String id;
        private String organizerName;
        private String organizerDescription;
        private String contactEmail;
        private String contactPhone;
    }
}
