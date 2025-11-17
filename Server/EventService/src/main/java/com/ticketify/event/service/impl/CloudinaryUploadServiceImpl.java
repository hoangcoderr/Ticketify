package com.ticketify.event.service.impl;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.ticketify.event.exception.FileUploadException;
import com.ticketify.event.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class CloudinaryUploadServiceImpl implements FileUploadService {

    private final Cloudinary cloudinary;

    @Override
    public String uploadFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new FileUploadException("File rỗng, không thể upload.");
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
}