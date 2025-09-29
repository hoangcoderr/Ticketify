package spring.ticketservice.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeDetailResponse {
    private String id;
    private String eventId;
    private String sessionId;
    private String ticketName;
    private String ticketDescription;
    private BigDecimal price;
    private String currency;
    private Integer totalQuantity;
    private Integer availableQuantity;
    private Integer reservedQuantity;
    private Integer soldQuantity;
    private LocalDateTime saleStartDatetime;
    private LocalDateTime saleEndDatetime;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}