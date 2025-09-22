package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventImageResponse {

    private String id;
    private String eventId;
    private String imageUrl;
    private LocalDateTime uploadedAt;
}
