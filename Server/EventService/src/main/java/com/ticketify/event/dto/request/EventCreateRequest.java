package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EventCreateRequest {
    @NotBlank
    private String title;
    private String description;
    private String categoryId;
    private String venueId;
    private String organizerId;
    private String mainImageUrl;
}
