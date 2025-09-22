package com.ticketify.event.service.impl;

import com.ticketify.event.dto.request.VenueRequest;
import com.ticketify.event.dto.request.VenueUpdateRequest;
import com.ticketify.event.dto.response.PaginationResponse;
import com.ticketify.event.dto.response.VenueResponse;
import com.ticketify.event.dto.response.VenuesListResponse;
import com.ticketify.event.entity.VenueEntity;
import com.ticketify.event.exception.VenueNotFoundException;
import com.ticketify.event.mapper.VenueMapper;
import com.ticketify.event.repository.VenueRepository;
import com.ticketify.event.service.VenueService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class VenueServiceImpl implements VenueService {
    
    private final VenueRepository venueRepository;
    private final VenueMapper venueMapper;

    @Override
    public VenueResponse create(VenueRequest request) {
        VenueEntity entity = venueMapper.toEntity(request);
        
        // Generate VENU### ID
        String lastId = venueRepository.findLastVenueId();
        int next = 1;
        if (lastId != null && lastId.startsWith("VENU")) {
            try {
                String num = lastId.substring(4);
                next = Integer.parseInt(num) + 1;
            } catch (NumberFormatException ex) {
                // ignore and default to 1
            }
        }
        String id = String.format("VENU%03d", next);
        entity.setId(id);
        
        VenueEntity saved = venueRepository.save(entity);
        return venueMapper.toResponse(saved);
    }

    @Override
    public VenueResponse update(String id, VenueUpdateRequest request) {
        VenueEntity existing = venueRepository.findById(id)
                .orElseThrow(() -> new VenueNotFoundException(id));
        
        if (request.getName() != null) existing.setName(request.getName());
        if (request.getDescription() != null) existing.setDescription(request.getDescription());
        if (request.getVenueName() != null) existing.setVenueName(request.getVenueName());
        if (request.getProvince() != null) existing.setProvince(request.getProvince());
        if (request.getDistrict() != null) existing.setDistrict(request.getDistrict());
        if (request.getWard() != null) existing.setWard(request.getWard());
        if (request.getStreetAddress() != null) existing.setStreetAddress(request.getStreetAddress());
        if (request.getLatitude() != null) existing.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) existing.setLongitude(request.getLongitude());
        if (request.getIsActive() != null) existing.setIsActive(request.getIsActive());
        
        VenueEntity saved = venueRepository.save(existing);
        return venueMapper.toResponse(saved);
    }

    @Override
    public VenueResponse getById(String id) {
        return venueRepository.findById(id)
                .map(venueMapper::toResponse)
                .orElseThrow(() -> new VenueNotFoundException(id));
    }

    @Override
    public VenuesListResponse list(String province, String district, String ward, Integer page, Integer limit) {
        // Default pagination values
        int pageNumber = page != null ? Math.max(0, page - 1) : 0; // Convert to 0-based
        int pageSize = limit != null ? Math.max(1, Math.min(limit, 100)) : 10; // Max 100 items per page
        
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<VenueEntity> venuePage = venueRepository.findByLocationFilters(province, district, ward, pageable);
        
        List<VenueResponse> venues = venuePage.getContent()
                .stream()
                .map(venueMapper::toResponse)
                .collect(Collectors.toList());
        
        PaginationResponse pagination = new PaginationResponse(
                venuePage.getNumber() + 1, // Convert back to 1-based
                venuePage.getTotalPages(),
                venuePage.getTotalElements()
        );
        
        VenuesListResponse response = new VenuesListResponse();
        response.setVenues(venues);
        response.setPagination(pagination);
        
        return response;
    }

    @Override
    public void delete(String id) {
        // Check if exists first
        venueRepository.findById(id)
                .orElseThrow(() -> new VenueNotFoundException(id));
        venueRepository.deleteById(id);
    }
}
