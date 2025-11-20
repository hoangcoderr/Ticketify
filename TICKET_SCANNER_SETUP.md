# Hướng dẫn tích hợp Ticket Scanner

## 1. Cài đặt thư viện

```bash
cd Web
npm install html5-qrcode
```

## 2. Thêm Route

Mở file `Web/src/App.jsx` hoặc file router chính, thêm:

```jsx
import OrganizerTicketScanner from "./pages/OrganizerTicketScanner/OrganizerTicketScanner";

// Trong <Routes>:
<Route path="/scanner" element={<OrganizerTicketScanner />} />
<Route path="/ticket-scanner" element={<OrganizerTicketScanner />} />
```

## 3. Thêm file âm thanh (Optional)

Tải 2 file âm thanh:
- `success.mp3` - Âm thanh "beep" khi quét thành công
- `error.mp3` - Âm thanh cảnh báo khi vé không hợp lệ

Đặt vào: `Web/public/sounds/`

Nguồn âm thanh miễn phí:
- https://mixkit.co/free-sound-effects/
- https://freesound.org/

## 4. Kiểm tra Backend API

Đảm bảo các endpoint sau đã hoạt động:

### Scan Ticket
```
POST http://localhost:8000/api/ticket-scans
Headers: Authorization: Bearer <token>
Body: {
  "qrCodeData": "TICKET_ID_OR_QR_DATA",
  "eventId": "EVENT_ID"
}
```

### Get Organizer by User
```
GET http://localhost:8000/api/events/organizers/user/{userId}
```

### Get Events by Organizer
```
GET http://localhost:8000/api/events/by-organizer/{organizerId}
```

## 5. Test trên Mobile

1. Đảm bảo chạy trên HTTPS hoặc localhost
2. Mở trình duyệt trên điện thoại
3. Truy cập: `https://your-domain.com/scanner`
4. Cho phép truy cập camera
5. Quét mã QR test

## 6. Tạo QR Code test

Để test, bạn có thể tạo QR code với nội dung là Ticket ID:

```javascript
// Sử dụng thư viện qrcode hoặc online tool
const qrData = "TICKET_123456";
// Generate QR code với data này
```

## 7. Thêm link vào Menu (Optional)

Trong AdminSidebar hoặc Header, thêm link:

```jsx
<Link to="/scanner" className="...">
  <Camera className="w-5 h-5" />
  <span>Soát Vé</span>
</Link>
```

## Lưu ý quan trọng

### HTTPS Required
Camera API chỉ hoạt động trên:
- `https://` (production)
- `http://localhost` (development)
- `http://127.0.0.1` (development)

### Quyền Camera
Người dùng phải cho phép truy cập camera lần đầu tiên.

### Organizer Check
- User phải đăng ký làm Organizer (có record trong bảng `organizers` với `userId`)
- Hoặc có role `ADMIN` (bypass check)
- Kiểm tra bằng API: `GET /api/events/organizers/user/{userId}`
- Nếu không tìm thấy organizer và không phải admin → Từ chối truy cập

### Âm thanh Autoplay
Trình duyệt chặn autoplay âm thanh. Âm thanh chỉ phát sau khi user đã tương tác với trang (click/tap).

## Troubleshooting

### Camera không bật
- Kiểm tra HTTPS
- Kiểm tra quyền camera trong browser settings
- Thử trình duyệt khác (Chrome/Safari)

### API lỗi 401
- Kiểm tra token trong localStorage
- Kiểm tra token còn hạn
- Đăng nhập lại

### Không có sự kiện
- Đảm bảo user đã tạo organizer
- Đảm bảo organizer đã có sự kiện
- Kiểm tra API response

### QR không quét được
- Đảm bảo QR code rõ nét
- Đủ ánh sáng
- Giữ camera ổn định
- Khoảng cách phù hợp (10-30cm)

## Files đã tạo

```
Web/
├── src/
│   ├── pages/
│   │   └── OrganizerTicketScanner/
│   │       ├── OrganizerTicketScanner.jsx
│   │       ├── OrganizerTicketScanner.css
│   │       └── README.md
│   └── services/
│       └── ticketScanService.js
└── public/
    └── sounds/
        ├── success.mp3 (cần thêm)
        ├── error.mp3 (cần thêm)
        └── README.md
```

## Demo Flow

1. User đăng nhập (phải đã đăng ký làm Organizer hoặc là Admin)
2. Truy cập `/scanner`
3. Hệ thống kiểm tra:
   - Gọi API lấy organizer theo userId
   - Nếu không tìm thấy và không phải admin → Từ chối
   - Nếu tìm thấy → Lấy danh sách sự kiện của organizer
4. Chọn sự kiện từ dropdown
5. Camera tự động bật
6. Quét QR code trên vé
7. Xem kết quả:
   - ✅ Xanh: Vé hợp lệ → Tự động quét tiếp sau 2s
   - ❌ Đỏ: Vé không hợp lệ → Bấm "Đóng" để quét tiếp
8. Lặp lại bước 6-7

## Support

Nếu gặp vấn đề, kiểm tra:
1. Console log trong browser (F12)
2. Network tab để xem API response
3. Camera permissions trong browser settings
