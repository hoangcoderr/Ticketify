package com.ticketify.notification.entity;

import com.ticketify.notification.constant.NotificationStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import jakarta.persistence.Lob;

import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "email_notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailNotification {

    @Id
    private String id;

    @Column(name = "template_id", nullable = false)
    private String templateId;

    @Column(name = "template_code", nullable = false, length = 100)
    private String templateCode;

    @Column(name = "recipient_email", nullable = false)
    private String recipientEmail;

    @Column(name = "recipient_name")
    private String recipientName;

    @Column(name = "user_id")
    private String userId;

    @Column(name = "order_id")
    private String orderId;

    @Column(name = "event_id")
    private String eventId;

    @Column(name = "payment_id")
    private String paymentId;

    @Column(name = "email_subject", nullable = false, length = 500)
    private String emailSubject;

    @Column(name = "email_html_body", nullable = false, columnDefinition = "TEXT")
    private String emailHtmlBody;

    @Column(name = "email_text_body", columnDefinition = "TEXT")
    private String emailTextBody;

    @Lob
    @Column(name = "template_variables", columnDefinition = "LONGTEXT")
    private String templateVariables;

    @Column(name = "has_attachments")
    private Boolean hasAttachments = false;

    @Column(name = "attachment_count")
    private Integer attachmentCount = 0;

    @Lob
    @Column(name = "attachment_info", columnDefinition = "LONGTEXT")
    private String attachmentInfo;

    @Column(name = "scheduled_at")
    private LocalDateTime scheduledAt;

    @Column(name = "reminder_type", length = 10)
    private String reminderType;

    @Column(name = "batch_id")
    private String batchId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private NotificationStatus status = NotificationStatus.PENDING;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Column(name = "failed_at")
    private LocalDateTime failedAt;

    @Column(name = "error_code", length = 50)
    private String errorCode;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "retry_count")
    private Integer retryCount = 0;

    @Column(name = "max_retry_attempts")
    private Integer maxRetryAttempts = 3;

    @Column(name = "next_retry_at")
    private LocalDateTime nextRetryAt;

    @Column(name = "provider_message_id")
    private String providerMessageId;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (scheduledAt == null) {
            scheduledAt = LocalDateTime.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
