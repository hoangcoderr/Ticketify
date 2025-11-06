package server.paymentservice.dto.external;

import lombok.Data;

/**
 * DTO cho response từ EventService GET /api/events/organizers/{organizerId}
 */
@Data
public class OrganizerDto {
    private String userId;
    private String email;
    private String fullName;
    private String bankName;
    private String bankAccountNumber;
    private String bankAccountHolder;
    // Các field khác có thể bỏ qua
}
