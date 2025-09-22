package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EventSessionRequest {
    
    @NotBlank(message = "Session name is required")
    private String sessionName;
    
    @NotNull(message = "Start datetime is required")
    private LocalDateTime startDatetime;
    
    @NotNull(message = "End datetime is required")
    private LocalDateTime endDatetime;
    
    @NotNull(message = "Sale start datetime is required")
    private LocalDateTime saleStartDatetime;
    
    @NotNull(message = "Sale end datetime is required")
    private LocalDateTime saleEndDatetime;
}
