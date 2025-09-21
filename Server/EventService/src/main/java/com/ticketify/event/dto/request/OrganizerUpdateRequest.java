package com.ticketify.event.dto.request;

import jakarta.validation.constraints.Email;
import lombok.Data;

@Data
public class OrganizerUpdateRequest {
    private String userId;
    private String organizerName;
    private String organizerDescription;
    private String organizerLogoUrl;
    
    @Email
    private String contactEmail;
    
    private String contactPhone;
    private String bankAccountHolder;
    private String bankAccountNumber;
    private String bankName;
    private String bankBranch;
}