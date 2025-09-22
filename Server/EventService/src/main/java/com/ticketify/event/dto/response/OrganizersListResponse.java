package com.ticketify.event.dto.response;

import lombok.Data;

import java.util.List;

@Data
public class OrganizersListResponse {
    private List<OrganizerResponse> organizers;
    private PaginationResponse pagination;
}