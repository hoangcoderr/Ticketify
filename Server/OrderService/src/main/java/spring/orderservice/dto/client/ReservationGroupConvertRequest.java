package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
//DTO để chuyển đổi vé (sau khi thanh toán)
public class ReservationGroupConvertRequest {
    private String orderId;
    private String userId;
    private String ownerEmail;
    private String ownerName;
    private String ownerPhone;
}