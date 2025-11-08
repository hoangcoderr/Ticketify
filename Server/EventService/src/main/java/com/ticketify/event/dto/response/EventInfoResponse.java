package com.ticketify.event.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Data@NoArgsConstructor
@AllArgsConstructor
@Getter@Setter
public class EventInfoResponse {
    String eventId;
    String eventName;
}
