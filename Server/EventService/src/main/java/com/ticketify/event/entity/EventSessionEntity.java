package com.ticketify.event.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "event_sessions")
@Data
public class EventSessionEntity {
    
    @Id
    @Column(name = "id", nullable = false)
    private String id;

    @Column(name = "event_id", nullable = false)
    private String eventId;
    // Huy thêm vô đó nha
    @Column(name = "event_name")
    private String eventName;
    //
    @Column(name = "session_name", nullable = false, length = 255)
    private String sessionName;
    
    @Column(name = "start_datetime", nullable = false)
    private LocalDateTime startDatetime;
    
    @Column(name = "end_datetime", nullable = false)
    private LocalDateTime endDatetime;
    
    @Column(name = "sale_start_datetime", nullable = false)
    private LocalDateTime saleStartDatetime;
    
    @Column(name = "sale_end_datetime", nullable = false)
    private LocalDateTime saleEndDatetime;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @PrePersist
    public void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.updatedAt == null) {
            this.updatedAt = LocalDateTime.now();
        }
    }
    
    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
