package com.ticketify.event.repository;

import com.ticketify.event.entity.EventEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EventRepository extends JpaRepository<EventEntity, String> {

    @Query("SELECT e FROM EventEntity e " +
           "JOIN CategoryEntity c ON e.categoryId = c.id " +
           "JOIN VenueEntity v ON e.venueId = v.id " +
           "WHERE (:categoryId IS NULL OR e.categoryId = :categoryId) " +
           "AND (:venueId IS NULL OR e.venueId = :venueId) " +
           "AND (:organizerId IS NULL OR e.organizerId = :organizerId) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "AND (:province IS NULL OR v.province = :province) " +
           "AND (:district IS NULL OR v.district = :district)")
    Page<EventEntity> findEventsWithFilters(
            @Param("categoryId") String categoryId,
            @Param("venueId") String venueId,
            @Param("organizerId") String organizerId,
            @Param("status") EventEntity.EventStatus status,
            @Param("province") String province,
            @Param("district") String district,
            Pageable pageable
    );

    @Query(value = "SELECT id FROM events WHERE id LIKE 'EVEN%' ORDER BY id DESC LIMIT 1", nativeQuery = true)
    String findLastEventId();

    // Search events by keyword (title, description)
    @Query("SELECT e FROM EventEntity e " +
           "JOIN CategoryEntity c ON e.categoryId = c.id " +
           "JOIN VenueEntity v ON e.venueId = v.id " +
           "WHERE (:q IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "       OR LOWER(e.description) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "AND (:categoryId IS NULL OR e.categoryId = :categoryId) " +
           "AND (:province IS NULL OR v.province = :province) " +
           "AND (:district IS NULL OR v.district = :district) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "AND (:startDate IS NULL OR e.createdAt >= :startDate) " +
           "AND (:endDate IS NULL OR e.createdAt <= :endDate)")
    Page<EventEntity> searchEvents(
            @Param("q") String q,
            @Param("categoryId") String categoryId,
            @Param("province") String province,
            @Param("district") String district,
            @Param("status") EventEntity.EventStatus status,
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate,
            Pageable pageable
    );

    // Find events by location (province, district, ward)
    @Query("SELECT e FROM EventEntity e " +
           "JOIN VenueEntity v ON e.venueId = v.id " +
           "WHERE (:province IS NULL OR v.province = :province) " +
           "AND (:district IS NULL OR v.district = :district) " +
           "AND (:ward IS NULL OR v.ward = :ward)")
    Page<EventEntity> findEventsByLocation(
            @Param("province") String province,
            @Param("district") String district,
            @Param("ward") String ward,
            Pageable pageable
    );

    // Find events by organizer
    Page<EventEntity> findByOrganizerId(String organizerId, Pageable pageable);

    // Find events by category
    Page<EventEntity> findByCategoryId(String categoryId, Pageable pageable);

    // Search events excluding specific categories (for "khac" category)
    @Query("SELECT e FROM EventEntity e " +
           "JOIN CategoryEntity c ON e.categoryId = c.id " +
           "JOIN VenueEntity v ON e.venueId = v.id " +
           "WHERE (:q IS NULL OR LOWER(e.title) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "       OR LOWER(e.description) LIKE LOWER(CONCAT('%', :q, '%'))) " +
           "AND (e.categoryId NOT IN :excludedCategories) " +
           "AND (:province IS NULL OR v.province = :province) " +
           "AND (:district IS NULL OR v.district = :district) " +
           "AND (:status IS NULL OR e.status = :status) " +
           "AND (:startDate IS NULL OR e.createdAt >= :startDate) " +
           "AND (:endDate IS NULL OR e.createdAt <= :endDate)")
    Page<EventEntity> searchEventsExcludingCategories(
            @Param("q") String q,
            @Param("excludedCategories") List<String> excludedCategories,
            @Param("province") String province,
            @Param("district") String district,
            @Param("status") EventEntity.EventStatus status,
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate,
            Pageable pageable
    );

    List<EventEntity> findByIsFeaturedTrueAndStatus(
            EventEntity.EventStatus status,
            Pageable pageable
    );
}
