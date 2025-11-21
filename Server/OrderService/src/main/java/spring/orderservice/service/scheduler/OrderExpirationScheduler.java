package spring.orderservice.service.scheduler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import spring.orderservice.service.OrderService;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderExpirationScheduler {
    private final OrderService orderService;

    @Scheduled(fixedRate = 60000) // Chạy mỗi 60s
    @Transactional
    public void processExpiredOrders() {
        try {
            orderService.processExpiredOrders();
        } catch (Exception e) {
            log.error("Error during expired order processing job: {}", e.getMessage());
        }
    }
}
