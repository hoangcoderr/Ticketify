package com.ticketify.event.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "event_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EventSessionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    private String eventId;
    private String sessionName;

    private LocalDateTime startDatetime;
    private LocalDateTime endDatetime;

    private LocalDateTime saleStartDatetime;
    private LocalDateTime saleEndDatetime;

    @Column(nullable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
