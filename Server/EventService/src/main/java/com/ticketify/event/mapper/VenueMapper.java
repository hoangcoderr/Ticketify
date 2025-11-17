package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.VenueRequest;
import com.ticketify.event.dto.response.VenueResponse;
import com.ticketify.event.entity.VenueEntity;
import org.springframework.stereotype.Component;

@Component
public class VenueMapper {
    public VenueEntity toEntity(VenueRequest r) {
        VenueEntity e = new VenueEntity();
        e.setName(r.getName());
        e.setDescription(r.getDescription());
        e.setVenueName(r.getVenueName());
        e.setProvince(r.getProvince());
        e.setDistrict(r.getDistrict());
        e.setWard(r.getWard());
        e.setStreetAddress(r.getStreetAddress());
        e.setLatitude(r.getLatitude());
        e.setLongitude(r.getLongitude());
        e.setIsActive(r.getIsActive() == null ? true : r.getIsActive());
        return e;
    }

    public VenueResponse toResponse(VenueEntity e) {
        if (e == null) return null;
        VenueResponse r = new VenueResponse();
        r.setId(e.getId());
        r.setName(e.getName());
        r.setDescription(e.getDescription());
        r.setVenueName(e.getVenueName());
        r.setProvince(e.getProvince());
        r.setDistrict(e.getDistrict());
        r.setWard(e.getWard());
        r.setStreetAddress(e.getStreetAddress());
        r.setFullAddress(e.getFullAddress());
        r.setLatitude(e.getLatitude());
        r.setLongitude(e.getLongitude());
        r.setIsActive(e.getIsActive());
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}