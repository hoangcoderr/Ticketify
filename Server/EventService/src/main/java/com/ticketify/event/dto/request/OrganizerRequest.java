package com.ticketify.event.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class OrganizerRequest {
    @NotBlank
    private String userId;
    
    @NotBlank
    private String organizerName;
    
    private String organizerDescription;
    private String organizerLogoUrl;
    
    @NotBlank
    @Email
    private String contactEmail;
    
    private String contactPhone;
    private String bankAccountHolder;
    private String bankAccountNumber;
    private String bankName;
    private String bankBranch;
}
