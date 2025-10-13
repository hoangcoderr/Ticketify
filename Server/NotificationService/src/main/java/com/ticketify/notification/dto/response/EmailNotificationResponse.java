package com.ticketify.notification.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EmailNotificationResponse {
    
    private String notificationId;
    private String templateCode;
    private String recipientEmail;
    private String emailSubject;
    private String status;
    private Boolean hasAttachments;
    private Integer attachmentCount;
    
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'")
    private LocalDateTime scheduledAt;
}
