package com.ticketify.event.service.impl;

import com.ticketify.event.exception.FileUploadException;
import com.ticketify.event.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.UUID;

@Service
// @Primary - Removed: Now using Cloudinary as primary storage
@RequiredArgsConstructor
@Slf4j
@Deprecated // This service is deprecated. Use CloudinaryUploadServiceImpl instead
public class LocalFileUploadServiceImpl implements FileUploadService {

    @Value("${file.upload.dir:uploads}")
    private String uploadDir;

    @Value("${file.upload.public-base:/uploads}")
    private String publicBase;

    @Override
    @Deprecated
    public String uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileUploadException("File rỗng, không thể upload.");
        }
        try {
            // Ensure base and sub folders exist: uploads/events/yyyy/MM
            LocalDate today = LocalDate.now();
            Path basePath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path targetDir = basePath.resolve(Paths.get("events",
                    String.valueOf(today.getYear()),
                    String.format("%02d", today.getMonthValue())));
            Files.createDirectories(targetDir);

            // Generate safe filename
            String original = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");
            String ext = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0 && dot < original.length() - 1) {
                ext = original.substring(dot);
            }
            String filename = UUID.randomUUID().toString().replace("-", "") + ext;
            Path targetFile = targetDir.resolve(filename);

            // Save file
            Files.copy(file.getInputStream(), targetFile);

            // Build public URL
            String publicPath = ensureStartsWithSlash(publicBase) + "/events/" + today.getYear() + "/" +
                    String.format("%02d", today.getMonthValue()) + "/" + filename;
            log.info("Saved file locally: {} -> {}", targetFile, publicPath);
            return publicPath;
        } catch (IOException ex) {
            log.error("Lỗi khi lưu file local: {}", ex.getMessage());
            throw new FileUploadException("Không thể lưu file: " + ex.getMessage(), ex);
        }
    }

    private String ensureStartsWithSlash(String p) {
        if (!StringUtils.hasText(p)) return "/uploads";
        return p.startsWith("/") ? p : "/" + p;
    }

    @Override
    @Deprecated
    public void deleteFile(String imageUrl) {
        throw new UnsupportedOperationException(
            "Local file storage is deprecated. This service no longer supports file deletion. " +
            "Please use CloudinaryUploadServiceImpl instead."
        );
    }
}

