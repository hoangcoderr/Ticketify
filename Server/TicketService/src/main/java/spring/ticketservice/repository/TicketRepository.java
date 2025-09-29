package spring.ticketservice.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import spring.ticketservice.contanst.TicketStatus;
import spring.ticketservice.entity.TicketEntity;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<TicketEntity, String> {

    Page<TicketEntity> findByOwnerUserId(String ownerUserId, Pageable pageable);

    Page<TicketEntity> findByOwnerUserIdAndStatus(String ownerUserId, TicketStatus status, Pageable pageable);

    Page<TicketEntity> findByEventId(String eventId, Pageable pageable);

    Page<TicketEntity> findByEventIdAndStatus(String eventId, TicketStatus status, Pageable pageable);

    List<TicketEntity> findByOrderId(String orderId);
}