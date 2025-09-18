package com.ticketify.event.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EventUpdateRequest {
    private String id;
    private String title;
    private String description;
    private String categoryId;
    private String venueId;
    private String organizerId;
    private String mainImageUrl;
    private String status;
}
