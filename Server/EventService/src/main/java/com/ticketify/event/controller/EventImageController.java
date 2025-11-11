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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;
import com.ticketify.event.repository.EventImageRepository;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventImageController {

    private final EventService eventService;
    private final EventImageRepository eventImageRepository;

    @Value("${file.upload.dir:uploads}")
    private String uploadDir;
    @Value("${file.upload.public-base:/uploads}")
    private String publicBase;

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
     * Serve image bytes via API for a given imageId (proxy for static files)
     * GET /api/events/images/{imageId}/file
     */
    @GetMapping("/images/{imageId}/file")
    public ResponseEntity<Resource> getImageFile(@PathVariable String imageId) throws IOException {
        var image = eventImageRepository.findById(imageId)
                .orElse(null);
        if (image == null || image.getImageUrl() == null) {
            return ResponseEntity.notFound().build();
        }
        String imageUrl = image.getImageUrl(); // expected like /uploads/events/yyyy/MM/filename.ext
        String base = ensureStartsWithSlash(publicBase);
        if (!imageUrl.startsWith(base)) {
            return ResponseEntity.notFound().build();
        }
        // Map public URL to local filesystem path
        String relative = imageUrl.substring(base.length());
        Path filePath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(relative.replaceFirst("^/+", ""));
        if (!Files.exists(filePath) || !Files.isRegularFile(filePath)) {
            return ResponseEntity.notFound().build();
        }
        FileSystemResource resource = new FileSystemResource(filePath);
        String contentType = Files.probeContentType(filePath);
        return ResponseEntity.ok()
                .header("Content-Type", contentType != null ? contentType : "application/octet-stream")
                .body(resource);
    }

    private String ensureStartsWithSlash(String p) {
        if (p == null || p.isEmpty()) return "/uploads";
        return p.startsWith("/") ? p : "/" + p;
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
