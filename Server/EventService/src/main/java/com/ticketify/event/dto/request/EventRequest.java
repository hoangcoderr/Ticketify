    package com.ticketify.event.dto.request;
    
    import jakarta.validation.constraints.NotBlank;
    import lombok.AllArgsConstructor;
    import lombok.Data;
    import lombok.NoArgsConstructor;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public class EventRequest {
    
        @NotBlank(message = "Title is required")
        private String title;
    
        private String description;
    
        @NotBlank(message = "Category ID is required")
        private String categoryId;
    
        @NotBlank(message = "Venue ID is required")
        private String venueId;
    
        @NotBlank(message = "Organizer ID is required")
        private String organizerId;
    
        private String confirmationMessage;
        private Boolean featured;
    }