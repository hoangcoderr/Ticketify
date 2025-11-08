package server.paymentservice.dto.external;

import lombok.Data;

/**
 * DTO cho response từ EventService GET /api/events/{eventId}
 */
@Data
public class EventDto {
    private String id;
    private String title;
    private String organizerId;
    private String status; // DRAFT, PUBLISHED, COMPLETED, CANCELLED
    // Các field khác có thể bỏ qua nếu không cần
}
