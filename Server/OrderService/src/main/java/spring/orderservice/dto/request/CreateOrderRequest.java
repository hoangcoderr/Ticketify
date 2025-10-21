package spring.orderservice.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class CreateOrderRequest {

    @NotBlank(message = "eventId không được để trống")
    private String eventId;

    // Có thể là null nếu sự kiện không chia theo phiên (session)
    private String sessionId;

    @NotEmpty(message = "Phải có ít nhất một loại vé")
    @Valid // Quan trọng: Yêu cầu validate các object bên trong List
    private List<OrderItemRequest> items;

    // ----- Thông tin khách hàng -----
    // Các trường này có thể là NULL nếu người dùng đã đăng nhập (vì chúng ta
    // sẽ lấy thông tin từ UserService qua JWT/userId).
    // BẮT BUỘC nếu là khách vãng lai (guest checkout).
    // Service của bạn sẽ phải kiểm tra logic này.

    @Email(message = "Email không hợp lệ")
    private String customerEmail;

    @Size(min = 2, message = "Tên khách hàng phải có ít nhất 2 ký tự")
    private String customerName;

    private String customerPhone;
}