package spring.ticketservice.entity;

import jakarta.persistence.*;
import lombok.*;
import spring.ticketservice.contanst.ScanResult;

import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_scans",
        indexes = {
                @Index(name = "idx_ts_event", columnList = "event_id"),
                @Index(name = "idx_ts_ticket", columnList = "ticket_id"),
                @Index(name = "idx_ts_result", columnList = "scan_result")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TicketScanEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "ticket_id", nullable = false)
    private String ticketId;

    @Column(name = "event_id", nullable = false)
    private String eventId;

    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "scan_result", nullable = false, length = 7)
    private ScanResult scanResult;

    @Column(name = "scanned_at", nullable = false)
    private LocalDateTime scannedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "description", length = 500)
    private String description;
    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        if (scannedAt == null) scannedAt = LocalDateTime.now();
    }
}