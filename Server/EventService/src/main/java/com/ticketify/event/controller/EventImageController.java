package com.ticketify.event.controller;

import com.ticketify.event.dto.request.EventImageRequest;
import com.ticketify.event.dto.response.EventImageResponse;
import com.ticketify.event.dto.response.EventImagesListResponse;
import com.ticketify.event.dto.response.BaseResponse;
import com.ticketify.event.service.EventService;
import com.ticketify.event.dto.response.ResponseFactory;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventImageController {

    private final EventService eventService;

    /**
     * Get all images for a specific event
     * GET /api/events/{eventId}/images
     */
    @GetMapping("/{eventId}/images")
    public ResponseEntity<BaseResponse<EventImagesListResponse>> getEventImages(
            @PathVariable String eventId) {
        
        EventImagesListResponse response = eventService.getEventImages(eventId);
        return ResponseEntity.ok(
                ResponseFactory.success("Event images retrieved successfully", response)
        );
    }

    /**
     * Add a new image to an event
     * POST /api/events/{eventId}/images
     */
    @PostMapping(value = "/{eventId}/images", consumes = {"multipart/form-data"})
    public ResponseEntity<BaseResponse<List<EventImageResponse>>> addEventImages(
                     @PathVariable String eventId,
                     @RequestParam("imageFiles") MultipartFile[] imageFiles
    ) {
        // Gọi service trả về danh sách
        List<EventImageResponse> responses = eventService.addEventImages(eventId, imageFiles);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ResponseFactory.success("Event images added successfully", responses)
        );
    }

    /**
     * Delete an image by image ID
     * DELETE /api/events/images/{imageId}
     */
    @DeleteMapping("/images/{imageId}")
    public ResponseEntity<BaseResponse<Void>> deleteEventImage(
            @PathVariable String imageId) {
        
        eventService.deleteEventImage(imageId);
        return ResponseEntity.ok(
                ResponseFactory.success("Event image deleted successfully", null)
        );
    }
}
