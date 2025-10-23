package spring.orderservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import spring.orderservice.entity.OrderItemEntity;

import java.util.List;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItemEntity, String> {

    // Lấy tất cả item của một đơn hàng
    List<OrderItemEntity> findByOrderId(String orderId);
}