package spring.ticketservice.entity;

import jakarta.persistence.*;
import lombok.*;
import spring.ticketservice.contanst.ReservationStatus;

import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_reservations",
        indexes = {
                @Index(name = "idx_tr_group", columnList = "group_id"),
                @Index(name = "idx_tr_type_status", columnList = "ticket_type_id,status"),
                @Index(name = "idx_tr_expires", columnList = "expires_at")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TicketReservationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private ReservationGroupEntity group;

    @Column(name = "ticket_type_id", nullable = false)
    private String ticketTypeId;

    @Column(nullable = false)
    private Integer quantity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ReservationStatus status;

    @Column(name = "reserved_at", nullable = false)
    private LocalDateTime reservedAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private int version;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        reservedAt = LocalDateTime.now();
        if (status == null) status = ReservationStatus.ACTIVE;
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}