package com.ticketify.event.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class VenueResponse {
    private String id;
    private String name;
    private String description;
    private String venueName;
    private String province;
    private String district;
    private String ward;
    private String streetAddress;
    private String fullAddress;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
