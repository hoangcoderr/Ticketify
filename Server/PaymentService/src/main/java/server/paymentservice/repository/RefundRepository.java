package server.paymentservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import server.paymentservice.entity.RefundEntity;
import server.paymentservice.entity.RefundStatus;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefundRepository extends JpaRepository<RefundEntity, Long> {

    /**
     * Tìm refund theo ticket ID
     */
    Optional<RefundEntity> findByTicketId(String ticketId);

    /**
     * Tìm refund theo order ID
     */
    List<RefundEntity> findByOrderId(String orderId);

    /**
     * Tìm refund theo customer ID
     */
    List<RefundEntity> findByCustomerId(String customerId);

    /**
     * Tìm refund theo SePay transaction ID
     */
    Optional<RefundEntity> findBySepayRefundTransactionId(String sepayRefundTransactionId);

    /**
     * Tìm refund theo status
     */
    List<RefundEntity> findByStatus(RefundStatus status);
}
