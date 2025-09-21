package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VenueRequest {
    @NotBlank
    private String name;
    
    private String description;
    
    @NotBlank
    private String venueName;
    
    @NotBlank
    private String province;
    
    @NotBlank
    private String district;
    
    @NotBlank
    private String ward;
    
    @NotBlank
    private String streetAddress;
    
    private BigDecimal latitude;
    private BigDecimal longitude;
    private Boolean isActive;
}
