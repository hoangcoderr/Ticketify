package com.ticketify.event.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventCreateResponse {
    private String id;
    private String title;
    private String status;
    private LocalDateTime createdAt;
}