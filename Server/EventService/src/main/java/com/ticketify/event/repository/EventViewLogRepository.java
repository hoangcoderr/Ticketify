package com.ticketify.event.repository;
import com.ticketify.event.entity.EventViewLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventViewLogRepository extends JpaRepository<EventViewLog, Long> {

    @Query("SELECT v.eventId FROM EventViewLog v " +
            "JOIN EventEntity e ON v.eventId = e.id " +
            "WHERE v.viewedAt >= :cutOffTime " +
            "AND e.status = 'PUBLISHED' " +
            "AND e.lastSessionEnd > CURRENT_TIMESTAMP " +
            "GROUP BY v.eventId " +
            "ORDER BY COUNT(v.eventId) DESC")
    List<String> findTrendingEventIds(
            @Param("cutOffTime") LocalDateTime cutOffTime,
            Pageable pageable // Dùng để LIMIT 10
    );

    @Modifying // Báo cho Spring biết đây là lệnh thay đổi dữ liệu (UPDATE/DELETE)
    @Transactional // Bắt buộc phải có Transaction
    @Query("DELETE FROM EventViewLog v WHERE v.viewedAt < :cutOffTime")
    void deleteByViewedAtBefore(@Param("cutOffTime") LocalDateTime cutOffTime);
}
