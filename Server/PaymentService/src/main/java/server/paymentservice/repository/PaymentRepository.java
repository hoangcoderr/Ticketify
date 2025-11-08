package server.paymentservice.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import server.paymentservice.entity.PaymentEntity;

import java.math.BigDecimal;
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
}


