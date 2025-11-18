package com.ticketify.event.dto.request;

import com.ticketify.event.entity.EventEntity;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventUpdateRequest {

    private String title;
    private String description;
    private String categoryId;
    private String venueId;
    private String organizerId;
    private String mainImageUrl;
    private String confirmationMessage;
    private EventEntity.EventStatus status;
    private String cancellationReason;
    private Boolean featured;
}
