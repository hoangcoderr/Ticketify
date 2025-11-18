package com.ticketify.event.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.ticketify.event.exception.FileUploadException;
import com.ticketify.event.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.Map;

@Service
@Primary
@RequiredArgsConstructor
@Slf4j
public class CloudinaryUploadServiceImpl implements FileUploadService {

    private final Cloudinary cloudinary;

    private static final String[] ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"};
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @Override
    public String uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileUploadException("File rỗng, không thể upload.");
        }

        // Validate file size
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new FileUploadException("Kích thước file vượt quá 10MB!");
        }

        // Validate MIME type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new FileUploadException("Chỉ chấp nhận file ảnh!");
        }

        // Validate file extension
        String filename = file.getOriginalFilename();
        if (filename == null || !isValidImageExtension(filename)) {
            throw new FileUploadException("Định dạng file không hợp lệ! Chỉ chấp nhận: " + 
                Arrays.toString(ALLOWED_EXTENSIONS));
        }

        try {
            log.info("Bắt đầu upload file: {}", file.getOriginalFilename());

            // Upload file lên Cloudinary
            // "resource_type", "auto" -> Tự động nhận diện (ảnh, video...)
            // "folder", "ticketify/events" -> Thư mục lưu trên Cloudinary
            Map<?, ?> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "resource_type", "auto",
                            "folder", "ticketify/events"
                    )
            );

            String secureUrl = (String) uploadResult.get("secure_url");

            if (secureUrl == null) {
                throw new FileUploadException("Không thể lấy URL sau khi upload.");
            }

            log.info("Upload thành công. URL: {}", secureUrl);
            return secureUrl;

        } catch (IOException e) {
            log.error("Lỗi IO khi upload file: {}", e.getMessage());
            throw new FileUploadException("Lỗi đọc file: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Lỗi không xác định khi upload lên Cloudinary: {}", e.getMessage());
            throw new FileUploadException("Lỗi upload: " + e.getMessage(), e);
        }
    }

    @Override
    public void deleteFile(String imageUrl) {
        if (imageUrl == null || imageUrl.isEmpty()) {
            log.warn("imageUrl rỗng, không thể xóa.");
            return;
        }

        try {
            // Extract public_id from Cloudinary URL
            // URL format: https://res.cloudinary.com/{cloud_name}/image/upload/{version}/ticketify/events/{filename}
            // We need: ticketify/events/{filename}
            String publicId = extractPublicIdFromUrl(imageUrl);
            
            if (publicId == null) {
                log.warn("Không thể extract public_id từ URL: {}", imageUrl);
                return;
            }

            log.info("Đang xóa file từ Cloudinary. Public ID: {}", publicId);

            Map<?, ?> result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            String resultStatus = (String) result.get("result");

            if ("ok".equals(resultStatus)) {
                log.info("Xóa file thành công. Public ID: {}", publicId);
            } else if ("not found".equals(resultStatus)) {
                log.warn("File không tồn tại trên Cloudinary. Public ID: {}", publicId);
            } else {
                log.warn("Xóa file không thành công. Status: {}, Public ID: {}", resultStatus, publicId);
            }

        } catch (Exception e) {
            log.error("Lỗi khi xóa file từ Cloudinary: {}", e.getMessage(), e);
            throw new FileUploadException("Lỗi xóa file: " + e.getMessage(), e);
        }
    }

    private boolean isValidImageExtension(String filename) {
        String lowerFilename = filename.toLowerCase();
        return Arrays.stream(ALLOWED_EXTENSIONS)
                .anyMatch(lowerFilename::endsWith);
    }

    /**
     * Extract public_id from Cloudinary URL
     * Example: https://res.cloudinary.com/dx9ce7uam/image/upload/v1234567890/ticketify/events/abc123.jpg
     * Returns: ticketify/events/abc123
     */
    private String extractPublicIdFromUrl(String imageUrl) {
        try {
            // Check if this is a Cloudinary URL
            if (!imageUrl.contains("cloudinary.com")) {
                return null;
            }

            // Find the position after /upload/
            int uploadIndex = imageUrl.indexOf("/upload/");
            if (uploadIndex == -1) {
                return null;
            }

            // Get the part after /upload/
            String afterUpload = imageUrl.substring(uploadIndex + 8); // 8 = length of "/upload/"

            // Remove version if present (v1234567890/)
            if (afterUpload.matches("^v\\d+/.*")) {
                int firstSlash = afterUpload.indexOf('/');
                afterUpload = afterUpload.substring(firstSlash + 1);
            }

            // Remove file extension
            int lastDot = afterUpload.lastIndexOf('.');
            if (lastDot > 0) {
                afterUpload = afterUpload.substring(0, lastDot);
            }

            return afterUpload;

        } catch (Exception e) {
            log.error("Lỗi khi extract public_id từ URL: {}", imageUrl, e);
            return null;
        }
    }
}