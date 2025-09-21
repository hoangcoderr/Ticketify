package com.ticketify.event.exception;

/**
 * Exception thrown when category is not found
 */
public class CategoryNotFoundException extends NotFoundException {
    
    public CategoryNotFoundException(String categoryId) {
        super("CATEGORY_NOT_FOUND", String.format("Category with id %s not found", categoryId));
    }
}