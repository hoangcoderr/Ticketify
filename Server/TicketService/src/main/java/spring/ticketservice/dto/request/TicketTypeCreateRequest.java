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

    @NotNull
    @Future(message = "Thời điểm bắt đầu bán vé phải ở tương lai") // <-- THÊM VÀO
    private LocalDateTime saleStartDatetime;

    @NotNull
    @Future(message = "Thời điểm kết thúc bán vé phải ở tương lai") // <-- THÊM VÀO
    private LocalDateTime saleEndDatetime;

    private Boolean isActive = true;
}