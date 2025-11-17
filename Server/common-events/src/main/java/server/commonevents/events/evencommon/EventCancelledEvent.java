package server.commonevents.events.evencommon;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class EventCancelledEvent {
    String eventId;
    String eventName;
    String reason;
}
