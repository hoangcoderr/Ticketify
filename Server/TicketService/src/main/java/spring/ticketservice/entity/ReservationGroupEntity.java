package spring.ticketservice.entity;

import jakarta.persistence.*;
import lombok.*;
import spring.ticketservice.contanst.ReservationGroupStatus;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "reservation_groups",
        indexes = {
                @Index(name = "idx_rg_user_status", columnList = "user_id,status"),
                @Index(name = "idx_rg_event_status", columnList = "event_id,status"),
                @Index(name = "idx_rg_expires", columnList = "expires_at")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class ReservationGroupEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "event_id", nullable = false)
    private String eventId;

    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private ReservationGroupStatus status;

    @Column(name = "total_quantity", nullable = false)
    private Integer totalQuantity;

    @Column(name = "reserved_at", nullable = false)
    private LocalDateTime reservedAt;

    @Column(name = "expires_at", nullable = false, columnDefinition = "TIMESTAMP(6)")
    private LocalDateTime expiresAt;

    @Column(name = "order_id")
    private String orderId;

    @Column(name = "note", length = 500)
    private String note;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private int version;

    @OneToMany(mappedBy = "group", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<TicketReservationEntity> items;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        reservedAt = LocalDateTime.now();
        if (status == null) status = ReservationGroupStatus.ACTIVE;
        if (totalQuantity == null) totalQuantity = 0;
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}