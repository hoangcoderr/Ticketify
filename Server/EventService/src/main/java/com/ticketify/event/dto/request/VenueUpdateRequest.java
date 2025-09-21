package com.ticketify.event.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class VenueUpdateRequest {
    private String name;
    private String description;
    private String venueName;
    private String province;
    private String district;
    private String ward;
    private String streetAddress;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Boolean isActive;
}