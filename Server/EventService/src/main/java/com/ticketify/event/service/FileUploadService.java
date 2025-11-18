package com.ticketify.event.service;

import com.ticketify.event.exception.FileUploadException;
import org.springframework.web.multipart.MultipartFile;

/**
 * Interface trừu tượng cho việc upload file.
 */
public interface FileUploadService {

    /**
     * Upload một file lên cloud storage.
     *
     * @param file File được gửi từ request
     * @return URL công khai (public URL) của file đã upload
     * @throws FileUploadException nếu upload thất bại
     */
    String uploadFile(MultipartFile file);

    /**
     * Xóa một file từ cloud storage.
     *
     * @param imageUrl URL của file cần xóa
     * @throws FileUploadException nếu xóa thất bại
     */
    void deleteFile(String imageUrl);

    // (Trong tương lai có thể thêm: String uploadFile(byte[] bytes, String originalFilename)...)
}