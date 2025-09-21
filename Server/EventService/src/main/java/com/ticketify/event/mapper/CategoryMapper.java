package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.CategoryRequest;
import com.ticketify.event.dto.response.CategoryResponse;
import com.ticketify.event.entity.CategoryEntity;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {
    public CategoryEntity toEntity(CategoryRequest r) {
        CategoryEntity e = new CategoryEntity();
        e.setName(r.getName());
        e.setIsActive(r.getIsActive() == null ? true : r.getIsActive());
        return e;
    }

    public CategoryResponse toResponse(CategoryEntity e) {
        if (e == null) return null;
        CategoryResponse r = new CategoryResponse();
        r.setId(e.getId());
        r.setName(e.getName());
        r.setIsActive(e.getIsActive());
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}
