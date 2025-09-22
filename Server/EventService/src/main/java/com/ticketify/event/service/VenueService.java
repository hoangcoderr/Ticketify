package com.ticketify.event.service;

import com.ticketify.event.dto.request.VenueRequest;
import com.ticketify.event.dto.request.VenueUpdateRequest;
import com.ticketify.event.dto.response.VenueResponse;
import com.ticketify.event.dto.response.VenuesListResponse;

public interface VenueService {
    VenueResponse create(VenueRequest request);
    VenueResponse update(String id, VenueUpdateRequest request);
    VenueResponse getById(String id);
    VenuesListResponse list(String province, String district, String ward, Integer page, Integer limit);
    void delete(String id);
}
