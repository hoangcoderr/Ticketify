package com.ticketify.notification.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class EmailNotificationRequest {
    
    @NotBlank(message = "User ID is required")
    private String userId;
    
    @NotBlank(message = "Recipient email is required")
    @Email(message = "Invalid email format")
    private String recipientEmail;
    
    private String recipientName;
    
    private String orderId;
    
    private String eventId;
    
    private String paymentId;
    
    private String reminderType; // "24H" or "1H" for EVENT_REMINDER
    
    private Map<String, Object> variables;
    
    private List<AttachmentRequest> attachments;
    
    /**
     * Embedded images cho email (CID -> image bytes)
     * Key: Content-ID (CID) - ví dụ: "qr-code-1"
     * Value: Image bytes (byte array)
     */
    private Map<String, byte[]> embeddedImages;
    
    @Data
    public static class AttachmentRequest {
        private String type;
        private String url;
        private String filename;
    }
}
