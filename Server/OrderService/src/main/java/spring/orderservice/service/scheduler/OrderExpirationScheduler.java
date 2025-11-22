package spring.orderservice.service.scheduler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import spring.orderservice.service.OrderService;

/**
 * Scheduler tự động hủy các Order hết hạn
 * Chạy độc lập để đảm bảo order không bị treo vĩnh viễn
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderExpirationScheduler {
    private final OrderService orderService;

    @Scheduled(fixedRate = 60000) // Chạy mỗi 60s
    public void processExpiredOrders() {
        try {
            log.info("=== ORDER EXPIRATION SCHEDULER: Bắt đầu quét ===");
            orderService.processExpiredOrders();
            log.info("=== ORDER EXPIRATION SCHEDULER: Hoàn thành ===");
        } catch (Exception e) {
            log.error("=== ORDER EXPIRATION SCHEDULER: Lỗi - {} ===", e.getMessage(), e);
        }
    }
}
