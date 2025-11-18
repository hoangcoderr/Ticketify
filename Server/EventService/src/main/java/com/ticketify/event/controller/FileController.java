package com.ticketify.event.controller;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

// @RestController - DEPRECATED: This controller is no longer needed as images are served directly from Cloudinary CDN
// All images are now stored on Cloudinary and accessible via their direct URLs
// If you need to serve local files for backward compatibility, uncomment @RestController
@RequiredArgsConstructor
@Slf4j
@Deprecated
public class FileController {

    @Value("${file.upload.dir:uploads}")
    private String uploadDir;

    /**
     * Serve static files from uploads directory
     * GET /uploads/**
     * Example: /uploads/events/2025/11/filename.jpg
     */
    @GetMapping("/uploads/**")
    public ResponseEntity<Resource> serveFile(HttpServletRequest request) {
        try {
            // Extract the path after /uploads/
            String requestURI = request.getRequestURI();
            log.debug("Serving file request: {}", requestURI);
            
            // Remove /uploads prefix
            String relativePath = requestURI.replaceFirst("^/uploads/", "");
            if (relativePath.isEmpty()) {
                log.warn("Empty path after /uploads/");
                return ResponseEntity.notFound().build();
            }
            
            // Build file path
            Path basePath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path filePath = basePath.resolve(relativePath).normalize();
            
            // Security check: ensure the file is within the upload directory
            if (!filePath.startsWith(basePath)) {
                log.warn("Path traversal attempt detected: {}", relativePath);
                return ResponseEntity.notFound().build();
            }
            
            // Check if file exists
            if (!Files.exists(filePath) || !Files.isRegularFile(filePath)) {
                log.warn("File not found: {}", filePath);
                return ResponseEntity.notFound().build();
            }
            
            // Determine content type
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                // Fallback based on file extension
                String fileName = filePath.getFileName().toString().toLowerCase();
                if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
                    contentType = MediaType.IMAGE_JPEG_VALUE;
                } else if (fileName.endsWith(".png")) {
                    contentType = MediaType.IMAGE_PNG_VALUE;
                } else if (fileName.endsWith(".gif")) {
                    contentType = MediaType.IMAGE_GIF_VALUE;
                } else {
                    contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
                }
            }
            
            Resource resource = new FileSystemResource(filePath);
            log.debug("Serving file: {} with content type: {}", filePath, contentType);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CACHE_CONTROL, "public, max-age=3600")
                    .body(resource);
                    
        } catch (Exception e) {
            log.error("Error serving file: {}", e.getMessage(), e);
            return ResponseEntity.notFound().build();
        }
    }
}

