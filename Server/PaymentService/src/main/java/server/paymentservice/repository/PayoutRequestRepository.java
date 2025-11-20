package server.paymentservice.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import server.paymentservice.entity.PayoutRequestEntity;
import server.paymentservice.entity.PayoutStatus;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Repository
public interface PayoutRequestRepository extends JpaRepository<PayoutRequestEntity, Long> {

    /**
     * Tìm theo payoutRequestId
     */
    Optional<PayoutRequestEntity> findByPayoutRequestId(String payoutRequestId);

    /**
     * Tìm theo eventId
     */
    List<PayoutRequestEntity> findByEventId(String eventId);

    /**
     * Tìm theo organizerId
     */
    List<PayoutRequestEntity> findByOrganizerId(String organizerId);

    /**
     * Tìm theo SePay transaction ID
     */
    Optional<PayoutRequestEntity> findBySepayPayoutTransactionId(String sepayPayoutTransactionId);

    /**
     * Tìm theo status
     */
    List<PayoutRequestEntity> findByStatus(PayoutStatus status);

    /**
     * Kiểm tra xem event đã có yêu cầu rút tiền nào đang chờ xử lý không
     */
    boolean existsByEventIdAndStatusIn(String eventId, List<PayoutStatus> statuses);

    /**
     * Tìm kiếm payout theo organizer/status/date range
     */
    @Query("""
            SELECT p FROM PayoutRequestEntity p
            WHERE (:organizerId IS NULL OR p.organizerId = :organizerId)
              AND (:status IS NULL OR p.status = :status)
              AND (:startDate IS NULL OR p.createdAt >= :startDate)
              AND (:endDate IS NULL OR p.createdAt <= :endDate)
            ORDER BY p.createdAt DESC
            """)
    Page<PayoutRequestEntity> searchPayouts(
            @Param("organizerId") String organizerId,
            @Param("status") PayoutStatus status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
}
