package spring.ticketservice.entity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_types",
        indexes = {
                @Index(name = "idx_tt_event_session", columnList = "event_id,session_id"),
                @Index(name = "idx_tt_event_active", columnList = "event_id,is_active"),
                @Index(name = "idx_tt_session_active", columnList = "session_id,is_active")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TicketTypeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "event_id", nullable = false)
    private String eventId;

    @Column(name = "session_id", nullable = false)
    private String sessionId;

    @Column(name = "ticket_name", nullable = false)
    private String ticketName;

    @Column(name = "ticket_description", columnDefinition = "TEXT")
    private String ticketDescription;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal price;

    @Column(length = 3, nullable = false)
    private String currency = "VND";

    @Column(name = "total_quantity", nullable = false)
    private Integer totalQuantity;

    @Column(name = "available_quantity", nullable = false)
    private Integer availableQuantity;

    @Column(name = "reserved_quantity", nullable = false)
    private Integer reservedQuantity;

    @Column(name = "sold_quantity", nullable = false)
    private Integer soldQuantity;

    @Column(name = "sale_start_datetime")
    private LocalDateTime saleStartDatetime;

    @Column(name = "sale_end_datetime")
    private LocalDateTime saleEndDatetime;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Version
    private int version;

    @PrePersist
    void prePersist() {
        createdAt = LocalDateTime.now();
        if (reservedQuantity == null) reservedQuantity = 0;
        if (soldQuantity == null) soldQuantity = 0;
        if (isActive == null) isActive = true;
        if (availableQuantity == null && totalQuantity != null) {
            availableQuantity = totalQuantity;
        }
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}