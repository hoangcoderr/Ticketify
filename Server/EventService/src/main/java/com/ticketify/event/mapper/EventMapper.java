package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.EventCreateRequest;
import com.ticketify.event.dto.request.EventUpdateRequest;
import com.ticketify.event.dto.response.EventResponse;
import com.ticketify.event.entity.EventEntity;
import org.springframework.stereotype.Component;

@Component
public class EventMapper {

    public EventEntity toEntity(EventCreateRequest req) {
        EventEntity e = new EventEntity();
        e.setTitle(req.getTitle());
        e.setDescription(req.getDescription());
        e.setCategoryId(req.getCategoryId());
        e.setVenueId(req.getVenueId());
        e.setOrganizerId(req.getOrganizerId());
        e.setMainImageUrl(req.getMainImageUrl());
        return e;
    }

    public EventResponse toResponse(EventEntity e) {
        if (e == null) return null;
        EventResponse r = new EventResponse();
        r.setId(e.getId());
        r.setTitle(e.getTitle());
        r.setDescription(e.getDescription());
        r.setCategoryId(e.getCategoryId());
        r.setVenueId(e.getVenueId());
        r.setOrganizerId(e.getOrganizerId());
        r.setMainImageUrl(e.getMainImageUrl());
        r.setStatus(e.getStatus() != null ? e.getStatus().name() : null);
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        r.setPublishedAt(e.getPublishedAt());
        return r;
    }

    public void updateEntityFromRequest(EventUpdateRequest req, EventEntity e) {
        if (req.getTitle() != null) e.setTitle(req.getTitle());
        if (req.getDescription() != null) e.setDescription(req.getDescription());
        if (req.getCategoryId() != null) e.setCategoryId(req.getCategoryId());
        if (req.getVenueId() != null) e.setVenueId(req.getVenueId());
        if (req.getOrganizerId() != null) e.setOrganizerId(req.getOrganizerId());
        if (req.getMainImageUrl() != null) e.setMainImageUrl(req.getMainImageUrl());
        if (req.getStatus() != null) e.setStatus(req.getStatus());
    }
}
