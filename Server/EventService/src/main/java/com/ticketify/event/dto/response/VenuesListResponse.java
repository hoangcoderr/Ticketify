package com.ticketify.event.dto.response;

import lombok.Data;

import java.util.List;

@Data
public class VenuesListResponse {
    private List<VenueResponse> venues;
    private PaginationResponse pagination;
}