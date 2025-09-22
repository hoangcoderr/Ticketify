package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.EventSessionRequest;
import com.ticketify.event.dto.response.EventSessionResponse;
import com.ticketify.event.entity.EventSessionEntity;
import org.springframework.stereotype.Component;

@Component
public class EventSessionMapper {
    public EventSessionEntity toEntity(EventSessionRequest r, String eventId) {
        EventSessionEntity e = new EventSessionEntity();
        e.setEventId(eventId);
        e.setSessionName(r.getSessionName());
        e.setStartDatetime(r.getStartDatetime());
        e.setEndDatetime(r.getEndDatetime());
        e.setSaleStartDatetime(r.getSaleStartDatetime());
        e.setSaleEndDatetime(r.getSaleEndDatetime());
        return e;
    }

    public EventSessionResponse toResponse(EventSessionEntity e) {
        if (e == null) return null;
        EventSessionResponse r = new EventSessionResponse();
        r.setId(e.getId());
        r.setEventId(e.getEventId());
        r.setSessionName(e.getSessionName());
        r.setStartDatetime(e.getStartDatetime());
        r.setEndDatetime(e.getEndDatetime());
        r.setSaleStartDatetime(e.getSaleStartDatetime());
        r.setSaleEndDatetime(e.getSaleEndDatetime());
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}