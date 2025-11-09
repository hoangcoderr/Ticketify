package server.paymentservice.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import server.paymentservice.entity.PaymentEntity;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<PaymentEntity, Long> {
    Optional<PaymentEntity> findByPaymentReference(String paymentReference);

    Page<PaymentEntity> findByOrderId(String orderId, Pageable pageable);

    Optional<PaymentEntity> findBySepayTransactionId(String sepayTransactionId);

    Optional<PaymentEntity> findBySepayReferenceCode(String sepayReferenceCode);

    Optional<PaymentEntity> findByNormalizedOrderNumber(String normalizedOrderNumber);

    Optional<PaymentEntity> findByNormalizedOrderNumberAndAmount(String normalizedOrderNumber, BigDecimal amount);

    Optional<PaymentEntity> findByOrderNumber(String orderNumber);

    Optional<PaymentEntity> findByOrderNumberAndAmount(String orderNumber, BigDecimal amount);

    // Tìm payments có normalized order number được chứa trong normalized content
    @Query("SELECT p FROM PaymentEntity p WHERE p.normalizedOrderNumber IS NOT NULL " +
           "AND :normalizedContent LIKE CONCAT('%', p.normalizedOrderNumber, '%')")
    List<PaymentEntity> findPaymentsWithOrderNumberContainedInContent(@Param("normalizedContent") String normalizedContent);

    // Tìm payments có normalized order number được chứa trong normalized content và amount khớp
    @Query("SELECT p FROM PaymentEntity p WHERE p.normalizedOrderNumber IS NOT NULL " +
           "AND :normalizedContent LIKE CONCAT('%', p.normalizedOrderNumber, '%') " +
           "AND p.amount = :amount")
    List<PaymentEntity> findPaymentsWithOrderNumberContainedInContentAndAmount(
            @Param("normalizedContent") String normalizedContent,
            @Param("amount") BigDecimal amount);
}



