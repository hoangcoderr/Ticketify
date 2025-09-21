package com.ticketify.event.dto.response;

import lombok.Data;

@Data
public class PaginationResponse {
    private int currentPage;
    private int totalPages;
    private long totalItems;
    
    public PaginationResponse(int currentPage, int totalPages, long totalItems) {
        this.currentPage = currentPage;
        this.totalPages = totalPages;
        this.totalItems = totalItems;
    }
}