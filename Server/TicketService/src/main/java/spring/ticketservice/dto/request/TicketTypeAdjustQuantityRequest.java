package spring.ticketservice.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketTypeAdjustQuantityRequest {

    @NotNull(message = "Số lượng bổ sung không được để trống")
    @Min(value = 1, message = "Số lượng bổ sung phải lớn hơn 0")
    private Integer additionalQuantity;

    @Size(max = 500, message = "Lý do không được vượt quá 500 ký tự")
    private String reason;
}
