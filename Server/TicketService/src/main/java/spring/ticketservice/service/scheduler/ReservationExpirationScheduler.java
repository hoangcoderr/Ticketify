package spring.ticketservice.service.scheduler;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import spring.ticketservice.service.ReservationGroupService;

/**
 * Scheduler tự động hủy các Reservation hết hạn
 * Chạy độc lập với OrderService để đảm bảo vé không bị khóa vĩnh viễn
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ReservationExpirationScheduler {
    
    private final ReservationGroupService reservationGroupService;

    /**
     * Quét và hủy các Reservation hết hạn mỗi 60 giây
     * Đây là safety net để đảm bảo vé luôn được trả lại kể cả khi OrderService gặp lỗi
     */
    @Scheduled(fixedRate = 60000) // Chạy mỗi 60 giây
    @Transactional
    public void processExpiredReservations() {
        try {
            log.debug("Bắt đầu quét Reservation hết hạn...");
            int expiredCount = reservationGroupService.expireReservations();
            
            if (expiredCount > 0) {
                log.info("Đã tự động hủy {} Reservation hết hạn", expiredCount);
            } else {
                log.debug("Không có Reservation nào hết hạn");
            }
        } catch (Exception e) {
            log.error("Lỗi khi xử lý Reservation hết hạn: {}", e.getMessage(), e);
        }
    }
}
