package com.ticketify.event.repository;

import com.ticketify.event.entity.OrganizerEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrganizerRepository extends JpaRepository<OrganizerEntity, String> {
    
    @Query("SELECT o FROM OrganizerEntity o WHERE :userId IS NULL OR o.userId = :userId")
    Page<OrganizerEntity> findByUserIdFilter(@Param("userId") String userId, Pageable pageable);
    
    List<OrganizerEntity> findByUserId(String userId);
    
    @Query(value = "SELECT o.id FROM organizers o WHERE o.id LIKE 'ORGA%' ORDER BY o.id DESC LIMIT 1", nativeQuery = true)
    String findLastOrganizerId();

    boolean existsByOrganizerNameIgnoreCase(String organizerName);

    boolean existsByOrganizerNameIgnoreCaseAndIdNot(String organizerName, String id);

    boolean existsByContactEmailIgnoreCase(String contactEmail);

    boolean existsByContactEmailIgnoreCaseAndIdNot(String contactEmail, String id);

    boolean existsByBankAccountNumber(String bankAccountNumber);

    boolean existsByBankAccountNumberAndIdNot(String bankAccountNumber, String id);
}
