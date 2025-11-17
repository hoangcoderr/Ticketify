package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderFailedEvent {
    private String orderId;
    private String customerEmail;
    private String reason;
}
