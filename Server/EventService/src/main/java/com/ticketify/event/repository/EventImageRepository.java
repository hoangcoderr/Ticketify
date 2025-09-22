package com.ticketify.event.repository;

import com.ticketify.event.entity.EventImageEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventImageRepository extends JpaRepository<EventImageEntity, String> {

    List<EventImageEntity> findByEventIdOrderByUploadedAtDesc(String eventId);

    @Query(value = "SELECT id FROM event_images WHERE id LIKE 'IMG%' ORDER BY id DESC LIMIT 1", nativeQuery = true)
    String findLastImageId();
}
