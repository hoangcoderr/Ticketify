package com.ticketify.event.repository;

import com.ticketify.event.entity.CategoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<CategoryEntity, String> {
	java.util.List<CategoryEntity> findByIsActive(Boolean isActive);

	@Query(value = "SELECT c.id FROM categories c WHERE c.id LIKE 'CATE%' ORDER BY c.id DESC LIMIT 1", nativeQuery = true)
	String findLastCateId();

	List<CategoryEntity> findByNameIn(List<String> names);

	/**
	 * Find category by name (case-insensitive)
	 */
	Optional<CategoryEntity> findByNameIgnoreCase(String name);
}
