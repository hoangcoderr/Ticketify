package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.EventImageRequest;
import com.ticketify.event.dto.response.EventImageResponse;
import com.ticketify.event.entity.EventImageEntity;
import org.springframework.stereotype.Component;

@Component
public class EventImageMapper {
    public EventImageEntity toEntity(EventImageRequest r, String eventId) {
        EventImageEntity e = new EventImageEntity();
        e.setEventId(eventId);
        e.setImageUrl(r.getImageUrl());
        return e;
    }

    public EventImageResponse toResponse(EventImageEntity e) {
        if (e == null) return null;
        EventImageResponse r = new EventImageResponse();
        r.setId(e.getId());
        r.setEventId(e.getEventId());
        r.setImageUrl(e.getImageUrl());
        r.setUploadedAt(e.getUploadedAt());
        return r;
    }
}