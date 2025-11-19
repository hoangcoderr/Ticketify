package com.ticketify.event.repository;

import com.ticketify.event.entity.VenueEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VenueRepository extends JpaRepository<VenueEntity, String> {
    
    @Query("SELECT v FROM VenueEntity v WHERE " +
           "(:province IS NULL OR v.province = :province) AND " +
           "(:district IS NULL OR v.district = :district) AND " +
           "(:ward IS NULL OR v.ward = :ward)")
    Page<VenueEntity> findByLocationFilters(
            @Param("province") String province,
            @Param("district") String district,
            @Param("ward") String ward,
            Pageable pageable);

    @Query(value = "SELECT v.id FROM venues v WHERE v.id LIKE 'VENU%' ORDER BY v.id DESC LIMIT 1", nativeQuery = true)
    String findLastVenueId();

    // Location helpers queries
    @Query("SELECT v.province as name, COUNT(DISTINCT e.id) as eventsCount " +
           "FROM VenueEntity v LEFT JOIN EventEntity e ON v.id = e.venueId " +
           "GROUP BY v.province " +
           "ORDER BY v.province")
    List<Object[]> findProvincesWithEventCounts();

    @Query("SELECT v.district as name, v.province as province, COUNT(DISTINCT e.id) as eventsCount " +
           "FROM VenueEntity v LEFT JOIN EventEntity e ON v.id = e.venueId " +
           "WHERE (:province IS NULL OR v.province = :province) " +
           "GROUP BY v.district, v.province " +
           "ORDER BY v.district")
    List<Object[]> findDistrictsWithEventCounts(@Param("province") String province);

    @Query("SELECT v.ward as name, v.district as district, v.province as province, COUNT(v.id) as venuesCount " +
           "FROM VenueEntity v " +
           "WHERE (:province IS NULL OR v.province = :province) " +
           "AND (:district IS NULL OR v.district = :district) " +
           "GROUP BY v.ward, v.district, v.province " +
           "ORDER BY v.ward")
    List<Object[]> findWardsWithVenueCounts(@Param("province") String province, @Param("district") String district);

    // Find venue IDs by location for filtering events
    @Query("SELECT v.id FROM VenueEntity v WHERE " +
           "(:province IS NULL OR :province = '' OR v.province = :province) AND " +
           "(:district IS NULL OR :district = '' OR v.district = :district)")
    List<String> findVenueIdsByLocation(@Param("province") String province, @Param("district") String district);
}
