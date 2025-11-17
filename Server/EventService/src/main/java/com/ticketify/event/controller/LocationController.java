package com.ticketify.event.controller;

import com.ticketify.event.dto.response.*;
import com.ticketify.event.service.EventService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/events/locations")
@RequiredArgsConstructor
public class LocationController {

    private final EventService eventService;

    /**
     * Get all provinces with event counts
     * GET /api/events/locations/provinces
     */
    @GetMapping("/provinces")
    public ResponseEntity<BaseResponse<ProvincesListResponse>> getProvinces() {
        ProvincesListResponse provinces = eventService.getProvinces();
        return ResponseFactory.ok(provinces);
    }

    /**
     * Get districts with event counts, optionally filtered by province
     * GET /api/events/locations/districts
     */
    @GetMapping("/districts")
    public ResponseEntity<BaseResponse<DistrictsListResponse>> getDistricts(
            @RequestParam(required = false) String province) {
        DistrictsListResponse districts = eventService.getDistricts(province);
        return ResponseFactory.ok(districts);
    }

    /**
     * Get wards with venue counts, optionally filtered by province and district
     * GET /api/events/locations/wards
     */
    @GetMapping("/wards")
    public ResponseEntity<BaseResponse<WardsListResponse>> getWards(
            @RequestParam(required = false) String province,
            @RequestParam(required = false) String district) {
        WardsListResponse wards = eventService.getWards(province, district);
        return ResponseFactory.ok(wards);
    }
}