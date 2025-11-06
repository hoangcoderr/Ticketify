package server.paymentservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import server.paymentservice.entity.EventRevenueEntity;

import java.math.BigDecimal;
import java.util.Optional;

@Repository
public interface EventRevenueRepository extends JpaRepository<EventRevenueEntity, Long> {

    /**
     * Tìm theo eventId
     */
    Optional<EventRevenueEntity> findByEventId(String eventId);

    /**
     * Cộng dồn doanh thu khi có đơn hàng mới
     */
    @Modifying
    @Query("UPDATE EventRevenueEntity e SET " +
           "e.totalRevenue = e.totalRevenue + :amount, " +
           "e.totalOrders = e.totalOrders + 1, " +
           "e.availableForPayout = e.availableForPayout + :amount, " +
           "e.lastUpdatedAt = CURRENT_TIMESTAMP " +
           "WHERE e.eventId = :eventId")
    int addRevenue(@Param("eventId") String eventId, @Param("amount") BigDecimal amount);

    /**
     * Trừ số tiền khả dụng khi tạo yêu cầu rút tiền
     */
    @Modifying
    @Query("UPDATE EventRevenueEntity e SET " +
           "e.availableForPayout = e.availableForPayout - :amount, " +
           "e.lastUpdatedAt = CURRENT_TIMESTAMP " +
           "WHERE e.eventId = :eventId AND e.availableForPayout >= :amount")
    int reservePayout(@Param("eventId") String eventId, @Param("amount") BigDecimal amount);

    /**
     * Cộng tổng số tiền đã rút khi hoàn tất
     */
    @Modifying
    @Query("UPDATE EventRevenueEntity e SET " +
           "e.totalPayout = e.totalPayout + :amount, " +
           "e.lastUpdatedAt = CURRENT_TIMESTAMP " +
           "WHERE e.eventId = :eventId")
    int completePayout(@Param("eventId") String eventId, @Param("amount") BigDecimal amount);
}
