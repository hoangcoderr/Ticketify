package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// 7. DTO để hủy giữ chỗ
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupCancelRequest {
    private String reason;
}
