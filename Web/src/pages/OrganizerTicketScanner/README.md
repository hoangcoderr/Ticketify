# Organizer Ticket Scanner

Trang quét vé dành cho Ban tổ chức sự kiện.

## Cài đặt

```bash
npm install html5-qrcode
```

## Tính năng

1. **Bảo mật**: 
   - User phải đăng ký làm Organizer (có record trong bảng `organizers`)
   - Hoặc có role ADMIN
   - Kiểm tra bằng cách gọi API lấy organizer theo userId
2. **Chọn sự kiện**: Dropdown danh sách sự kiện của organizer
3. **Quét QR**: Sử dụng camera để quét mã QR trên vé
4. **Kết quả trực quan**:
   - ✅ Vé hợp lệ: Modal xanh, tự động đóng sau 2s
   - ❌ Vé không hợp lệ: Modal đỏ, cần bấm nút đóng
5. **Âm thanh**: Phát âm thanh thành công/lỗi (cần file mp3)

## API Backend

### Scan Ticket
```
POST /api/ticket-scans
Headers: Authorization: Bearer <token>
Body: {
  "qrCodeData": "...",
  "eventId": "..."
}
```

### Get Organizer Events
```
GET /api/events/organizers/user/{userId}
GET /api/events/by-organizer/{organizerId}
```

## Lưu ý

1. **HTTPS**: Camera chỉ hoạt động trên HTTPS hoặc localhost
2. **Quyền camera**: Người dùng phải cho phép truy cập camera
3. **Âm thanh**: Đặt file `success.mp3` và `error.mp3` vào `/public/sounds/`
4. **Mobile**: Giao diện đã tối ưu cho điện thoại

## Sử dụng

1. Đăng nhập với tài khoản ORGANIZER
2. Truy cập `/scanner` hoặc `/ticket-scanner`
3. Chọn sự kiện cần soát vé
4. Hướng camera vào mã QR trên vé
5. Xem kết quả và tiếp tục quét

## Route

Thêm vào `App.jsx` hoặc router:

```jsx
import OrganizerTicketScanner from "./pages/OrganizerTicketScanner/OrganizerTicketScanner";

// In routes:
<Route path="/scanner" element={<OrganizerTicketScanner />} />
<Route path="/ticket-scanner" element={<OrganizerTicketScanner />} />
```
