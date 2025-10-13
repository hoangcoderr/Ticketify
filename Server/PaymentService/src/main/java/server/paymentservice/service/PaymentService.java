package server.paymentservice.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import server.paymentservice.dto.request.PaymentCreateRequest;
import server.paymentservice.entity.PaymentEntity;

import java.util.Optional;

public interface PaymentService {
    PaymentEntity create(PaymentCreateRequest request);

    Optional<PaymentEntity> getById(Long id);

    Optional<PaymentEntity> getByReference(String paymentReference);

    Page<PaymentEntity> listByOrder(String orderId, Pageable pageable);

    PaymentEntity cancel(Long id, String reason);

    int cleanupExpired();
}



