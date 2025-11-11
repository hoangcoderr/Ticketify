package spring.ticketservice.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeCreateRequest {

    @NotBlank
    private String eventId;

    @NotBlank
    private String sessionId;

    @NotBlank
    @Size(max = 255)
    private String ticketName;

    @Size(max = 1000)
    private String ticketDescription;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    @Digits(integer = 13, fraction = 2)
    private BigDecimal price;

    @NotBlank
    @Size(max = 3)
    private String currency = "VND";

    @NotNull
    @Min(1)
    private Integer totalQuantity;

    // Bỏ quản lý thời gian mở/đóng bán ở TicketType. Session sẽ quản lý window bán.
    private LocalDateTime saleStartDatetime;
    private LocalDateTime saleEndDatetime;

    private Boolean isActive = true;
}