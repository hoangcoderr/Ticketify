package com.ticketify.event.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_view_logs")
@Data
@NoArgsConstructor
public class EventViewLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_id", nullable = false)
    private String eventId;

    @Column(name = "viewed_at", nullable = false, updatable = false)
    private LocalDateTime viewedAt;

    public EventViewLog(String eventId, LocalDateTime viewedAt) {
        this.eventId = eventId;
        this.viewedAt = viewedAt;
    }
}