package com.ticketify.event.repository;

import com.ticketify.event.entity.EventSessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface EventSessionRepository extends JpaRepository<EventSessionEntity, String> {
    
    /**
     * Find all sessions for a specific event, ordered by start datetime
     */
    List<EventSessionEntity> findByEventIdOrderByStartDatetimeAsc(String eventId);
    
    /**
     * Find the last session ID for generating the next SESSxxx ID
     */
                     @Query(value = "SELECT id FROM event_sessions WHERE id LIKE 'SESS%' ORDER BY id DESC LIMIT 1", nativeQuery = true)
                     String findLastSessionId();
    
    /**
     * Count sessions for a specific event
     */
    long countByEventId(String eventId);
    
    /**
     * Check if any session exists for an event within a date range
     */
    @Query("SELECT COUNT(s) > 0 FROM EventSessionEntity s WHERE s.eventId = :eventId " +
           "AND ((s.startDatetime <= :endDate AND s.endDatetime >= :startDate))")
    boolean existsSessionInDateRange(@Param("eventId") String eventId, 
                                   @Param("startDate") java.time.LocalDateTime startDate, 
                                   @Param("endDate") java.time.LocalDateTime endDate);

    @Query("SELECT MAX(s.endDatetime) FROM EventSessionEntity s WHERE s.eventId = :eventId")
    LocalDateTime findMaxEndDatetimeByEventId(@Param("eventId") String eventId);
}
