package com.ticketify.event.service;

import com.ticketify.event.dto.request.CategoryRequest;
import com.ticketify.event.dto.request.CategoryUpdateRequest;
import com.ticketify.event.dto.response.CategoryResponse;

import java.util.List;

public interface CategoryService {
    CategoryResponse create(CategoryRequest req);
    CategoryResponse update(String id, CategoryUpdateRequest req);
    CategoryResponse getById(String id);
    List<CategoryResponse> list(Boolean isActive);
    void delete(String id);
    
    /**
     * Find category by name (case-insensitive)
     * @param name Category name
     * @return CategoryResponse or null if not found
     */
    CategoryResponse findByName(String name);
}
