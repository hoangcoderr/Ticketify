package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventStatusResponse {

    private String id;
    private String status;
    private LocalDateTime publishedAt;
    private String cancellationReason;
    private LocalDateTime updatedAt;
}