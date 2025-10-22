package spring.orderservice.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class CreateOrderRequest {

    @NotBlank(message = "eventId không được để trống")
    private String eventId;

    @NotBlank(message = "sessionId không được để trống")
    private String sessionId;

    @NotEmpty(message = "Phải có ít nhất một loại vé")
    @Valid
    private List<OrderItemRequest> items;

    @Email(message = "Email không hợp lệ")
    private String customerEmail;

    @Size(min = 2, message = "Tên khách hàng phải có ít nhất 2 ký tự")
    private String customerName;

    private String customerPhone;
}