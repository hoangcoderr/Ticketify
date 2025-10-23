package spring.orderservice.repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import spring.orderservice.entity.OrderEntity;
import spring.orderservice.enums.OrderStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<OrderEntity, String> {

    // Dùng để tìm các đơn hàng PENDING đã hết hạn
    List<OrderEntity> findByStatusAndExpiresAtBefore(OrderStatus status, LocalDateTime now);

    // Dùng để lấy lịch sử đơn hàng của user (phân trang)
    // Bạn sẽ cần thêm Page và Pageable
    Page<OrderEntity> findByCustomerUserId(String customerUserId, Pageable pageable);

    // Tìm theo email (nếu cần cho guest)
    Page<OrderEntity> findByCustomerEmail(String customerEmail, Pageable pageable);
}