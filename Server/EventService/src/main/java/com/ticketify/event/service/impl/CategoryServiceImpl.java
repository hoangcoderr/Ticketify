package com.ticketify.event.service.impl;

import com.ticketify.event.dto.request.CategoryRequest;
import com.ticketify.event.dto.request.CategoryUpdateRequest;
import com.ticketify.event.dto.response.CategoryResponse;
import com.ticketify.event.entity.CategoryEntity;
import com.ticketify.event.exception.CategoryNotFoundException;
import com.ticketify.event.mapper.CategoryMapper;
import com.ticketify.event.repository.CategoryRepository;
import com.ticketify.event.service.CategoryService;
import com.ticketify.event.util.SlugUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryServiceImpl implements CategoryService {
    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    @Override
    public CategoryResponse create(CategoryRequest req) {
        CategoryEntity e = categoryMapper.toEntity(req);
        // generate id in format CATE### (3-digit zero-padded)
        String last = categoryRepository.findLastCateId();
        int next = 1;
        if (last != null && last.startsWith("CATE")) {
            try {
                String num = last.substring(4);
                next = Integer.parseInt(num) + 1;
            } catch (NumberFormatException ex) {
                // ignore and default to 1
            }
        }
        String id = String.format("CATE%03d", next);
        e.setId(id);
        CategoryEntity saved = categoryRepository.save(e);
        return categoryMapper.toResponse(saved);
    }

    @Override
    public CategoryResponse update(String id, CategoryUpdateRequest req) {
        CategoryEntity existing = categoryRepository.findById(id)
                .orElseThrow(() -> new CategoryNotFoundException(id));
        if (req.getName() != null) existing.setName(req.getName());
        if (req.getIsActive() != null) existing.setIsActive(req.getIsActive());
        CategoryEntity saved = categoryRepository.save(existing);
        return categoryMapper.toResponse(saved);
    }

    @Override
    public CategoryResponse getById(String id) {
        return categoryRepository.findById(id).map(categoryMapper::toResponse)
                .orElseThrow(() -> new CategoryNotFoundException(id));
    }

    @Override
    public List<CategoryResponse> list(Boolean isActive) {
        java.util.List<com.ticketify.event.entity.CategoryEntity> items;
        if (isActive == null) {
            items = categoryRepository.findAll();
        } else {
            items = categoryRepository.findByIsActive(isActive);
        }
        return items.stream().map(categoryMapper::toResponse).collect(Collectors.toList());
    }

    @Override
    public void delete(String id) {
        categoryRepository.deleteById(id);
    }

    @Override
    public CategoryResponse findByName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return null;
        }
        return categoryRepository.findByNameIgnoreCase(name.trim())
                .map(categoryMapper::toResponse)
                .orElse(null);
    }

    @Override
    public List<String> findIdsByNames(List<String> names) {
        return categoryRepository.findByNameIn(names)
                .stream()
                .map(CategoryEntity::getId)
                .collect(Collectors.toList());
    }

    @Override
    public String findIdBySlugOrName(String inputSlug) {
        List<CategoryEntity> allCategories = categoryRepository.findAll();
        for (CategoryEntity cat : allCategories) {
            // Tạo slug từ Name trong DB: "Âm nhạc" -> "am-nhac"
            String currentSlug = SlugUtils.toSlug(cat.getName());
            if (currentSlug.equalsIgnoreCase(inputSlug) || cat.getName().equalsIgnoreCase(inputSlug)) {
                return cat.getId();
            }
        }
        return null;
    }
}
