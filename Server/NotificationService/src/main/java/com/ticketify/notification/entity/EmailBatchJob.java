package com.ticketify.notification.entity;

import com.ticketify.notification.constant.BatchStatus;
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
@Table(name = "email_batch_jobs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmailBatchJob {

    @Id
    private String id;

    @Column(name = "batch_type", nullable = false, length = 50)
    private String batchType;

    @Column(name = "event_id")
    private String eventId;

    @Column(name = "template_code", nullable = false, length = 100)
    private String templateCode;

    @Lob
    @Column(name = "batch_data", columnDefinition = "LONGTEXT")
    private String batchData; // JSON string

    @Column(name = "recipient_count")
    private Integer recipientCount = 0;

    @Column(name = "scheduled_notifications")
    private Integer scheduledNotifications = 0;

    @Column(name = "sent_notifications")
    private Integer sentNotifications = 0;

    @Column(name = "failed_notifications")
    private Integer failedNotifications = 0;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private BatchStatus status = BatchStatus.PENDING;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
