package com.ticketify.event.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class OrganizerResponse {
    private String id;
    private String userId;
    private String organizerName;
    private String organizerDescription;
    private String organizerLogoUrl;
    private String contactEmail;
    private String contactPhone;
    private String bankAccountHolder;
    private String bankAccountNumber;
    private String bankName;
    private String bankBranch;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
