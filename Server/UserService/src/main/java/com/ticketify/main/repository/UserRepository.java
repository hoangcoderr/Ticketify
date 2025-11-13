package com.ticketify.main.repository;

import com.ticketify.main.constant.Role;
import com.ticketify.main.entity.UserEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserEntity, String> {
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    Optional<UserEntity> findByEmail(String email);
    Optional<UserEntity> findByPhone(String phone);
    List<UserEntity> findByRole(Role role);
    Page<UserEntity> findByRole(Role role, Pageable pageable);

    @Query("SELECT u FROM UserEntity u WHERE " +
            "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
            "LOWER(u.email) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<UserEntity> searchUsers(@Param("searchTerm") String searchTerm, Pageable pageable);

    long countByRole(Role role);

    // OAuth methods
    Optional<UserEntity> findByGoogleId(String googleId);
    Optional<UserEntity> findByEmailOrGoogleId(String email, String googleId);
}
