package server.paymentservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import server.paymentservice.entity.PayoutRequestEntity;
import server.paymentservice.entity.PayoutStatus;

import java.util.List;
import java.util.Optional;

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
}
