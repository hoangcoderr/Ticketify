package com.ticketify.notification.dto.response;

import lombok.Data;

@Data
public class BatchJobResponse {
    
    private String batchId;
    private String eventId;
    private Integer recipientCount;
    private Integer scheduledNotifications;
}
