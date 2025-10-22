package spring.orderservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import spring.orderservice.entity.OrderRefundEntity;

import java.util.Optional;

@Repository
public interface OrderRefundRepository extends JpaRepository<OrderRefundEntity, String> {
    Optional<OrderRefundEntity> findByRefundNumber(String refundNumber);
}
