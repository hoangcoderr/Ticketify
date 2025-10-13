package spring.ticketservice.entity;

import jakarta.persistence.*;
import lombok.*;
import spring.ticketservice.contanst.TicketStatus;

import java.time.LocalDateTime;

@Entity
@Table(name = "tickets",
        indexes = {
                @Index(name = "idx_t_event", columnList = "event_id"),
                @Index(name = "idx_t_session", columnList = "session_id"),
                @Index(name = "idx_t_owner", columnList = "owner_user_id"),
                @Index(name = "idx_t_type", columnList = "ticket_type_id")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TicketEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "event_id", nullable = false)
    private String eventId;

    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @Column(name = "ticket_type_id", nullable = false)
    private String ticketTypeId;

    @Column(name = "order_id")
    private String orderId;

    @Column(name = "owner_user_id", nullable = false)
    private String ownerUserId;

    @Column(name = "owner_name")
    private String ownerName;

    @Column(name = "owner_email")
    private String ownerEmail;

    @Column(name = "owner_phone", length = 20)
    private String ownerPhone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TicketStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private int version;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        if (status == null) status = TicketStatus.SOLD;
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}