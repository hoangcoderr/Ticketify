package spring.ticketservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_qr_codes",
        indexes = {
                @Index(name = "idx_qr_ticket_active", columnList = "ticket_id,is_active")
        })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class TicketQrCodeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false, unique = true)
    private TicketEntity ticket;

    @Column(name = "qr_code_data", nullable = false, columnDefinition = "TEXT")
    private String qrCodeData;

    @Column(name = "qr_code_hash", nullable = false, length = 128, unique = true)
    private String qrCodeHash;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "generated_at", nullable = false, updatable = false)
    private LocalDateTime generatedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    void prePersist() {
        generatedAt = LocalDateTime.now();
        if (isActive == null) isActive = true;
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}