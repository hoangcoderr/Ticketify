package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

// 3. Gửi khi Order bị Hủy (để NotificationService gửi mail)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCancelledEvent {
    private String orderId;
    private String customerEmail;
    private String reason;
}
