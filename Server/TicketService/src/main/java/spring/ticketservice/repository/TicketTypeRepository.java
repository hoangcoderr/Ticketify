package spring.ticketservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import spring.ticketservice.entity.TicketTypeEntity;


import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TicketTypeRepository extends JpaRepository<TicketTypeEntity, String> {

    List<TicketTypeEntity> findByEventId(String eventId);

    List<TicketTypeEntity> findBySessionId(String sessionId);

    boolean existsByEventIdAndSessionIdAndTicketName(String eventId, String sessionId, String ticketName);

    @Query("SELECT tt FROM TicketTypeEntity tt " +
            "WHERE tt.id = :ticketTypeId AND tt.isActive = true " +
            "AND (tt.saleStartDatetime IS NULL OR tt.saleStartDatetime <= :currentTime) " +
            "AND (tt.saleEndDatetime IS NULL OR tt.saleEndDatetime > :currentTime) " +
            "AND (tt.totalQuantity - COALESCE(tt.reservedQuantity, 0) - COALESCE(tt.soldQuantity, 0)) >= :requestedQuantity")
    Optional<TicketTypeEntity> findSaleableForQuantity(@Param("ticketTypeId") String ticketTypeId,
                                                       @Param("requestedQuantity") Integer requestedQuantity,
                                                        @Param("currentTime") LocalDateTime currentTime);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET tt.availableQuantity = tt.availableQuantity - :quantity, " +
            "tt.reservedQuantity = tt.reservedQuantity + :quantity " +
            "WHERE tt.id = :ticketTypeId AND tt.availableQuantity >= :quantity")
    int reserveTickets(@Param("ticketTypeId") String ticketTypeId, @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET " +
            "tt.availableQuantity = tt.availableQuantity + :quantity, " +
            "tt.reservedQuantity = CASE " +
            "  WHEN tt.reservedQuantity >= :quantity THEN tt.reservedQuantity - :quantity " +
            "  ELSE 0 " +
            "END " +
            "WHERE tt.id = :ticketTypeId")
    int releaseReservedTickets(@Param("ticketTypeId") String ticketTypeId, @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET tt.reservedQuantity = tt.reservedQuantity - :quantity, " +
            "tt.soldQuantity = tt.soldQuantity + :quantity " +
            "WHERE tt.id = :ticketTypeId AND tt.reservedQuantity >= :quantity")
    int convertReservedToSold(@Param("ticketTypeId") String ticketTypeId, @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET tt.totalQuantity = tt.totalQuantity + :additionalQuantity, " +
            "tt.availableQuantity = tt.availableQuantity + :additionalQuantity " +
            "WHERE tt.id = :ticketTypeId")
    int increaseQuantity(@Param("ticketTypeId") String ticketTypeId,
                         @Param("additionalQuantity") Integer additionalQuantity);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET tt.availableQuantity = tt.availableQuantity + :quantity, " +
            "tt.soldQuantity = tt.soldQuantity - :quantity " +
            "WHERE tt.id = :ticketTypeId AND tt.soldQuantity >= :quantity")
    int refundSoldTickets(@Param("ticketTypeId") String ticketTypeId,
                         @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE TicketTypeEntity tt SET tt.availableQuantity = tt.totalQuantity - COALESCE(tt.reservedQuantity, 0) - COALESCE(tt.soldQuantity, 0) " +
            "WHERE tt.id = :ticketTypeId")
    int syncAvailableQuantity(@Param("ticketTypeId") String ticketTypeId);
}