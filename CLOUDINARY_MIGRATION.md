# Migration từ Local Storage sang Cloudinary

## 📋 Tổng quan

Dự án đã được cập nhật để sử dụng **Cloudinary** làm storage chính thay vì lưu file cục bộ. Tất cả các ảnh mới sẽ được upload lên Cloudinary CDN.

## ✅ Các thay đổi đã thực hiện

### Backend (Server/EventService)

#### 1. **FileUploadService Interface**
- ✅ Thêm method `deleteFile(String imageUrl)` để xóa file

#### 2. **CloudinaryUploadServiceImpl**
- ✅ Thêm `@Primary` annotation → Cloudinary là storage mặc định
- ✅ Thêm validation:
  - File size: Max 10MB
  - MIME type: Chỉ chấp nhận `image/*`
  - Extensions: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`
- ✅ Implement `deleteFile()`: Extract public_id và gọi `cloudinary.uploader().destroy()`

#### 3. **LocalFileUploadServiceImpl**
- ✅ Xóa `@Primary` annotation
- ✅ Thêm `@Deprecated` annotation
- ✅ Implement `deleteFile()` với UnsupportedOperationException

#### 4. **EventServiceImpl**
- ✅ `deleteEventImage()` giờ xóa file vật lý trên Cloudinary trước khi xóa DB record

#### 5. **FileController**
- ✅ Comment `@RestController` và thêm `@Deprecated`
- ℹ️ Endpoint `/uploads/**` không còn cần thiết vì dùng Cloudinary CDN

#### 6. **application.properties**
- ✅ Thêm comment và hướng dẫn sử dụng environment variables
- ⚠️ **QUAN TRỌNG**: Credentials vẫn hardcoded cho development

### Frontend (Web)

#### 1. **EventDetail.jsx**
- ✅ Simplify `getImageUrl()` helper
- ✅ Xóa logic xử lý `/uploads` path và localhost routing
- ✅ Cloudinary URLs (https://) được sử dụng trực tiếp

#### 2. **EditEvent.jsx**
- ✅ Simplify logic hiển thị ảnh
- ✅ Xóa logic prefix `/uploads` và event-service origin
- ✅ Sử dụng trực tiếp `imageUrl` từ Cloudinary

## 🔒 Bảo mật - QUAN TRỌNG

### ⚠️ Hiện tại (Development)
```properties
cloudinary.cloud-name=${CLOUDINARY_CLOUD_NAME:dx9ce7uam}
cloudinary.api-key=${CLOUDINARY_API_KEY:[REDACTED]}
cloudinary.api-secret=${CLOUDINARY_API_SECRET:[REDACTED]}
```

### ✅ Production - BẮT BUỘC phải làm

#### Windows:
```powershell
# PowerShell
$env:CLOUDINARY_CLOUD_NAME="dx9ce7uam"
$env:CLOUDINARY_API_KEY="[REDACTED]"
$env:CLOUDINARY_API_SECRET="[REDACTED]"
```

#### Linux/Mac:
```bash
export CLOUDINARY_CLOUD_NAME="dx9ce7uam"
export CLOUDINARY_API_KEY="[REDACTED]"
export CLOUDINARY_API_SECRET="[REDACTED]"
```

#### Docker:
```yaml
# docker-compose.yml
services:
  event-service:
    environment:
      - CLOUDINARY_CLOUD_NAME=dx9ce7uam
      - CLOUDINARY_API_KEY=[REDACTED]
      - CLOUDINARY_API_SECRET=[REDACTED]
```

#### IntelliJ IDEA:
1. Run → Edit Configurations
2. Environment variables → Add:
   - `CLOUDINARY_CLOUD_NAME=dx9ce7uam`
   - `CLOUDINARY_API_KEY=[REDACTED]`
   - `CLOUDINARY_API_SECRET=[REDACTED]`

## 🧪 Testing Checklist

### 1. Upload ảnh mới
- [ ] Upload ảnh chính khi tạo event
- [ ] Upload nhiều ảnh cho event
- [ ] Kiểm tra URL trả về có format Cloudinary: `https://res.cloudinary.com/...`
- [ ] Verify validation: file size > 10MB bị reject
- [ ] Verify validation: file không phải image bị reject

### 2. Xem ảnh
- [ ] Ảnh hiển thị đúng trong EventDetail
- [ ] Ảnh hiển thị đúng trong EditEvent
- [ ] Ảnh hiển thị đúng trong danh sách events
- [ ] Không có 404 errors trong browser console

### 3. Xóa ảnh
- [ ] Xóa ảnh từ EditEvent page
- [ ] Verify ảnh bị xóa khỏi Cloudinary (check Cloudinary Dashboard)
- [ ] Verify DB record cũng bị xóa

### 4. Backward Compatibility
- [ ] Ảnh cũ (nếu có) vẫn hiển thị được với local path
- [ ] Migration từ local sang Cloudinary hoạt động (nếu có script)

## 📊 So sánh Before/After

| Feature | Before (Local) | After (Cloudinary) |
|---------|---------------|-------------------|
| Storage | Local filesystem | Cloudinary CDN |
| URL Format | `/uploads/events/2025/11/uuid.jpg` | `https://res.cloudinary.com/dx9ce7uam/image/upload/v123/ticketify/events/uuid.jpg` |
| CDN | ❌ Không có | ✅ Có (Global CDN) |
| Compression | ❌ Không tự động | ✅ Tự động optimize |
| Scalability | ⚠️ Phụ thuộc disk | ✅ Unlimited |
| Delete | ❌ Chỉ xóa DB | ✅ Xóa cả file vật lý |
| Validation | ❌ Chỉ check extension | ✅ MIME type + Extension + Size |
| Backup | ❌ Manual | ✅ Cloudinary tự backup |

## 🚀 Rollout Plan

### Phase 1: Development (✅ DONE)
- [x] Implement Cloudinary integration
- [x] Add validation
- [x] Update frontend
- [x] Test locally

### Phase 2: Staging (TODO)
- [ ] Deploy lên staging environment
- [ ] Set environment variables
- [ ] Test toàn bộ flow
- [ ] Performance testing

### Phase 3: Production (TODO)
- [ ] Backup existing local images
- [ ] Set production environment variables
- [ ] Deploy code
- [ ] Monitor Cloudinary usage
- [ ] (Optional) Migrate old images to Cloudinary

## 📝 Notes

### Cloudinary Folder Structure
```
ticketify/
  └── events/
      ├── uuid1.jpg
      ├── uuid2.png
      └── ...
```

### Giới hạn Cloudinary (Free Plan)
- ✅ Storage: 25GB
- ✅ Bandwidth: 25GB/month
- ✅ Transformations: 25 credits/month

### Nếu cần quay lại Local Storage
1. Bỏ `@Primary` khỏi `CloudinaryUploadServiceImpl`
2. Thêm lại `@Primary` vào `LocalFileUploadServiceImpl`
3. Uncomment `@RestController` trong `FileController`
4. Restart service

## 🐛 Troubleshooting

### Lỗi: "File rỗng, không thể upload"
- Kiểm tra multipart config trong `application.properties`:
  ```properties
  spring.servlet.multipart.max-file-size=10MB
  spring.servlet.multipart.max-request-size=20MB
  ```

### Lỗi: "Cloudinary authentication failed"
- Verify environment variables đã được set
- Restart application sau khi set env vars

### Ảnh không hiển thị
- Kiểm tra browser console có lỗi CORS không
- Verify URL format: phải bắt đầu với `https://res.cloudinary.com`
- Check Cloudinary Dashboard xem file có tồn tại không

### Performance chậm
- Cloudinary có thể cần thời gian optimize lần đầu
- Sử dụng Cloudinary transformations để resize ảnh

## 📚 Resources

- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [Cloudinary Java SDK](https://cloudinary.com/documentation/java_integration)
- [Image Transformation Guide](https://cloudinary.com/documentation/image_transformations)

---

**Last Updated:** 2025-11-17
**Author:** AI Assistant
**Status:** ✅ Development Complete, Ready for Testing
