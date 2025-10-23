package spring.orderservice.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class OrderItemRequest {

    @NotBlank(message = "ticketTypeId không được để trống")
    private String ticketTypeId;

    @Min(value = 1, message = "Số lượng vé phải ít nhất là 1")
    private int quantity;

    // *** LƯU Ý QUAN TRỌNG: ***
    // KHÔNG BAO GIỜ thêm trường 'unitPrice' (đơn giá) vào DTO này.
    // Giá vé PHẢI được lấy từ TicketService hoặc database ở backend
    // để tránh việc người dùng giả mạo giá (price tampering) từ frontend.

}
