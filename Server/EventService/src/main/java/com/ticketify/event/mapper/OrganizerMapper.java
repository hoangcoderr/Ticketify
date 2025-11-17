package com.ticketify.event.mapper;

import com.ticketify.event.dto.request.OrganizerRequest;
import com.ticketify.event.dto.response.OrganizerResponse;
import com.ticketify.event.entity.OrganizerEntity;
import org.springframework.stereotype.Component;

@Component
public class OrganizerMapper {
    public OrganizerEntity toEntity(OrganizerRequest r) {
        OrganizerEntity e = new OrganizerEntity();
        e.setUserId(r.getUserId());
        e.setOrganizerName(r.getOrganizerName());
        e.setOrganizerDescription(r.getOrganizerDescription());
        e.setOrganizerLogoUrl(r.getOrganizerLogoUrl());
        e.setContactEmail(r.getContactEmail());
        e.setContactPhone(r.getContactPhone());
        e.setBankAccountHolder(r.getBankAccountHolder());
        e.setBankAccountNumber(r.getBankAccountNumber());
        e.setBankName(r.getBankName());
        e.setBankBranch(r.getBankBranch());
        return e;
    }

    public OrganizerResponse toResponse(OrganizerEntity e) {
        if (e == null) return null;
        OrganizerResponse r = new OrganizerResponse();
        r.setId(e.getId());
        r.setUserId(e.getUserId());
        r.setOrganizerName(e.getOrganizerName());
        r.setOrganizerDescription(e.getOrganizerDescription());
        r.setOrganizerLogoUrl(e.getOrganizerLogoUrl());
        r.setContactEmail(e.getContactEmail());
        r.setContactPhone(e.getContactPhone());
        r.setBankAccountHolder(e.getBankAccountHolder());
        r.setBankAccountNumber(e.getBankAccountNumber());
        r.setBankName(e.getBankName());
        r.setBankBranch(e.getBankBranch());
        r.setCreatedAt(e.getCreatedAt());
        r.setUpdatedAt(e.getUpdatedAt());
        return r;
    }
}