package spring.orderservice.dto.client;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventSessionResponse {

    private String id; // Session ID
    private String eventId;
    private String eventName;
    private String sessionName;
    private LocalDateTime startDatetime;
    private LocalDateTime endDatetime;
}