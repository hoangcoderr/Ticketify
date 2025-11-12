package com.ticketify.event.repository;
import com.ticketify.event.entity.EventViewLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventViewLogRepository extends JpaRepository<EventViewLog, Long> {

    /**
     * Query tính toán Top 10 Event ID thịnh hành nhất
     */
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
}
