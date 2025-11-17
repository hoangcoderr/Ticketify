package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventImageRequest {

    @NotBlank(message = "Image URL is required")
    private String imageUrl;
}
