package com.ticketify.event.service;

import com.ticketify.event.dto.request.OrganizerRequest;
import com.ticketify.event.dto.request.OrganizerUpdateRequest;
import com.ticketify.event.dto.response.OrganizerResponse;
import com.ticketify.event.dto.response.OrganizersListResponse;

import java.util.List;

public interface OrganizerService {
    OrganizerResponse create(OrganizerRequest request);
    OrganizerResponse update(String id, OrganizerUpdateRequest request);
    OrganizerResponse getById(String id);
    OrganizersListResponse list(String userId, Integer page, Integer limit);
    List<OrganizerResponse> getByUserId(String userId);
    void delete(String id);
}
