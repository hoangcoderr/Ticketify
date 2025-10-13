package spring.ticketservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import spring.ticketservice.entity.TicketQrCodeEntity;

import java.util.Optional;

@Repository
public interface TicketQrCodeRepository extends JpaRepository<TicketQrCodeEntity, String> {

    Optional<TicketQrCodeEntity> findByTicketId(String ticketId);

    @Modifying
    @Query("UPDATE TicketQrCodeEntity q SET q.isActive = false WHERE q.ticket.id = :ticketId")
    void deactivateByTicketId(@Param("ticketId") String ticketId);

    @Query("SELECT q FROM TicketQrCodeEntity q WHERE q.qrCodeData = :qrCodeData AND q.isActive = true")
    Optional<TicketQrCodeEntity> findActiveByQrCodeData(@Param("qrCodeData") String qrCodeData);
}