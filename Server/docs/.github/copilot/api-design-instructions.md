---
applyTo: ["backend/**/controller/**/*.java", "docs/api/**/*.md"]
---

# Quy tắc thiết kế RESTful API

- **Đặt tên endpoint**:
  - Sử dụng danh từ số nhiều (plural nouns) cho resources (ví dụ: `/tickets`, `/users`).
  - Sử dụng các phương thức HTTP một cách chính xác:
    - `GET`: Lấy dữ liệu.
    - `POST`: Tạo mới dữ liệu.
    - `PUT`: Cập nhật toàn bộ dữ liệu.
    - `PATCH`: Cập nhật một phần dữ liệu.
    - `DELETE`: Xóa dữ liệu.
- **Định dạng dữ liệu**: Luôn sử dụng JSON cho request body và response body.
- **Phiên bản (Versioning)**: Đặt phiên bản API trên URL (ví dụ: `/api/v1/tickets`).
- **Response Status Codes**:
  - `200 OK`: Thành công cho `GET`, `PUT`, `PATCH`.
  - `201 Created`: Tạo mới thành công (`POST`).
  - `204 No Content`: Xóa thành công (`DELETE`).
  - `400 Bad Request`: Lỗi từ phía client (validation failed).
  - `401 Unauthorized`: Chưa xác thực.
  - `403 Forbidden`: Không có quyền truy cập.
  - `404 Not Found`: Không tìm thấy resource.
  - `500 Internal Server Error`: Lỗi từ server.
- **Cấu trúc response**:
  - **Thành công**: `{ "success": true, "data": {...} }`
  - **Thất bại**: `{ "success": false, "error": { "code": "ERROR_CODE", "message": "Mô tả lỗi" } }`