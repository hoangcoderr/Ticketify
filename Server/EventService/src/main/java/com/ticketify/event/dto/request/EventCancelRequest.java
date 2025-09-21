package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventCancelRequest {

    @NotBlank(message = "Cancellation reason is required")
    private String cancellationReason;
}