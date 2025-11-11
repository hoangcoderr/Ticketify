package spring.ticketservice.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeUpdateRequest {

    @Size(max = 255)
    private String ticketName;

    @Size(max = 1000)
    private String ticketDescription;

    @DecimalMin(value = "0.0", inclusive = false)
    @Digits(integer = 13, fraction = 2)
    private BigDecimal price;

    // Bỏ quản lý sale window ở TicketType
    private LocalDateTime saleStartDatetime;
    private LocalDateTime saleEndDatetime;

    private Boolean isActive;
}