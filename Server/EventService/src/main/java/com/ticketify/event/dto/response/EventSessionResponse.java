package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventSessionResponse {
    
    private String id;
    private String eventId;
    private String eventName;
    private String sessionName;
    private LocalDateTime startDatetime;
    private LocalDateTime endDatetime;
    private LocalDateTime saleStartDatetime;
    private LocalDateTime saleEndDatetime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
