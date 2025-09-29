package spring.ticketservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import spring.ticketservice.contanst.ScanResult;
import spring.ticketservice.entity.TicketScanEntity;

import java.util.List;

@Repository
public interface TicketScanRepository extends JpaRepository<TicketScanEntity, String> {

    List<TicketScanEntity> findByTicketIdOrderByScannedAtDesc(String ticketId);

    List<TicketScanEntity> findByEventIdOrderByScannedAtDesc(String eventId);
}