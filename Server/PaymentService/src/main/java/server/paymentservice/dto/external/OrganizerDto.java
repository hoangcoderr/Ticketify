package server.paymentservice.dto.external;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

/**
 * DTO cho response từ EventService GET /api/events/organizers/{organizerId}
 * Map với OrganizerResponse từ EventService
 */
@Data
public class OrganizerDto {
    private String id;
    private String userId;
    
    @JsonProperty("organizerName")
    private String fullName; // Map từ organizerName
    
    @JsonProperty("contactEmail")
    private String email; // Map từ contactEmail
    
    private String organizerDescription;
    private String contactPhone;
    private String bankName;
    private String bankAccountNumber;
    private String bankAccountHolder;
    private String bankBranch;
}
