package spring.orderservice.dto.client;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationGroupResponse {
    private String id; // <-- Đây là Reservation Group ID
    private LocalDateTime expiresAt; // <-- Thời gian hết hạn
    // ... các trường khác
}
