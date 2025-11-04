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

    @Future(message = "Thời điểm bắt đầu bán vé phải ở tương lai")
    private LocalDateTime saleStartDatetime;
    @Future(message = "Thời điểm kết thúc bán vé phải ở tương lai")
    private LocalDateTime saleEndDatetime;

    private Boolean isActive;
}