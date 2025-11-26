package com.ticketify.event.service;

import com.ticketify.event.repository.EventViewLogRepository;
import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
@RequiredArgsConstructor
public class TrendingService {

    private final EventViewLogRepository eventViewLogRepository;

    // Sử dụng CopyOnWriteArrayList để đảm bảo an toàn luồng (thread-safe)
    // khi đọc và ghi cache
    @Getter
    private volatile List<String> cachedTrendingEventIds = new CopyOnWriteArrayList<>();

    // Lấy Top 10
    private static final int TRENDING_LIMIT = 10;
    // Nhìn lại 48 giờ
    private static final int TRENDING_LOOKBACK_HOURS = 48;

    /**
     * Tự động chạy mỗi 15 phút để tính toán lại Top Trending
     */
    @Scheduled(fixedRate = 900000) // 900,000ms = 15 phút
    @Transactional(readOnly = true)
    public void calculateTrendingEvents() {
        log.info("Bắt đầu tác vụ tính toán Top Trending...");

        try {
            LocalDateTime cutOffTime = LocalDateTime.now().minusHours(TRENDING_LOOKBACK_HOURS);
            Pageable limit = PageRequest.of(0, TRENDING_LIMIT);

            // 1. Query DB
            List<String> topEventIds = eventViewLogRepository.findTrendingEventIds(cutOffTime, limit);

            // 2. Cập nhật cache (một cách an toàn)
            this.cachedTrendingEventIds = new CopyOnWriteArrayList<>(topEventIds);

            log.info("Cập nhật Top Trending cache thành công. Tìm thấy {} sự kiện.", topEventIds.size());

        } catch (Exception e) {
            log.error("Lỗi nghiêm trọng khi tính toán Top Trending: {}", e.getMessage(), e);
        }
    }

    @Scheduled(cron = "0 0 2 * * ?") // thực hiện lúc 2h sáng cho đỡ đông người vô web
    public void cleanupOldLogs() {
        log.info("Bắt đầu dọn dẹp log xem cũ...");


        // Xóa dữ liệu cũ hơn 48 giờ có thể config
        LocalDateTime cutOff = LocalDateTime.now().minusHours(48);

        try {
            // Gọi hàm repository đã tối ưu
            eventViewLogRepository.deleteByViewedAtBefore(cutOff);
            log.info("Đã xóa các log xem cũ trước {}", cutOff);
        } catch (Exception e) {
            log.error("Lỗi khi dọn dẹp log: {}", e.getMessage());
        }
    }
}