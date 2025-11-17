package spring.ticketservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import spring.ticketservice.contanst.ReservationStatus;
import spring.ticketservice.entity.TicketReservationEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TicketReservationRepository extends JpaRepository<TicketReservationEntity, String> {

    List<TicketReservationEntity> findByGroupId(String groupId);

    List<TicketReservationEntity> findByGroupIdAndStatus(String groupId, ReservationStatus status);

    @Query("SELECT r FROM TicketReservationEntity r WHERE r.group.id = :groupId " +
            "AND r.status = 'ACTIVE' AND r.expiresAt > :now")
    List<TicketReservationEntity> findActiveItems(@Param("groupId") String groupId,
                                                  @Param("now") LocalDateTime now);

    @Query("SELECT r FROM TicketReservationEntity r WHERE r.ticketTypeId = :ticketTypeId " +
            "AND r.status = 'ACTIVE' AND r.expiresAt > :now")
    List<TicketReservationEntity> findActiveByTicketType(@Param("ticketTypeId") String ticketTypeId,
                                                         @Param("now") LocalDateTime now);

    Optional<TicketReservationEntity> findByIdAndStatus(String id, ReservationStatus status);

    @Modifying
    @Query("UPDATE TicketReservationEntity r SET r.status = :status WHERE r.id = :reservationId")
    int updateStatus(@Param("reservationId") String reservationId,
                     @Param("status") ReservationStatus status);
}