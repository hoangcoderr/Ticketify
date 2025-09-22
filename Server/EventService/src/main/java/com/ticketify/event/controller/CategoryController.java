package com.ticketify.event.controller;

import com.ticketify.event.dto.request.CategoryRequest;
import com.ticketify.event.dto.request.CategoryUpdateRequest;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.dto.response.CategoriesListResponse;
import com.ticketify.event.dto.response.CategoryResponse;
import com.ticketify.event.dto.response.ResponseFactory;
import com.ticketify.event.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/events/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ResponseEntity<BaseResponse<CategoryResponse>> create(@Valid @RequestBody CategoryRequest req) {
        return ResponseFactory.ok(categoryService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BaseResponse<CategoryResponse>> update(@PathVariable String id, @RequestBody CategoryUpdateRequest req) {
        return ResponseFactory.ok(categoryService.update(id, req));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BaseResponse<CategoryResponse>> get(@PathVariable String id) {
        return ResponseFactory.ok(categoryService.getById(id));
    }

    @GetMapping
    public ResponseEntity<BaseResponse<CategoriesListResponse>> list(@RequestParam(required = false) Boolean isActive) {
        java.util.List<CategoryResponse> list = categoryService.list(isActive);
        CategoriesListResponse resp = new CategoriesListResponse();
        resp.setCategories(list);
        return ResponseFactory.ok(resp);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<BaseResponse<Void>> delete(@PathVariable String id) {
        // ensure exists to return 404 if not found
        categoryService.getById(id);
        categoryService.delete(id);
        return ResponseFactory.ok(null);
    }

        @GetMapping("/helloworld")
    public ResponseEntity<String> helloworld() {
        return ResponseEntity.ok("helloworld");
    }
}
