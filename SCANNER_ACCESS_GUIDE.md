# Hướng dẫn truy cập Trang Soát Vé

## Cách truy cập

### 1. Từ Header (Dropdown Menu)
1. Đăng nhập vào hệ thống
2. Click vào icon User (góc phải trên)
3. Trong dropdown menu, chọn **"Soát vé sự kiện"** (màu xanh lá, icon Camera)

### 2. Truy cập trực tiếp
- URL: `http://localhost:5173/scanner`
- Hoặc: `http://localhost:5173/ticket-scanner`

## Ai có thể truy cập?

### ✅ Được phép:
1. **Admin** - Có quyền truy cập đầy đủ
2. **User đã đăng ký làm Organizer** - Có record trong bảng `organizers`

### ❌ Bị từ chối:
- User thường chưa đăng ký làm Organizer
- User chưa đăng nhập

## Cách đăng ký làm Organizer

1. Đăng nhập vào hệ thống
2. Truy cập: `/create-event`
3. Điền form đăng ký Ban tổ chức (bắt buộc lần đầu)
4. Sau khi đăng ký thành công → Có thể truy cập trang Soát Vé

## Vị trí nút trong Header

```
Header
└── User Icon (Dropdown)
    ├── Vé của tôi
    ├── 🎥 Soát vé sự kiện  ← NÚT MỚI (màu xanh)
    ├── Tài khoản của tôi
    └── Đăng xuất
```

## Giao diện nút

- **Icon**: Camera (🎥)
- **Text**: "Soát vé sự kiện"
- **Màu**: Xanh lá (green-400)
- **Vị trí**: Sau "Vé của tôi", trước "Tài khoản của tôi"

## Lưu ý

- Nút chỉ hiển thị khi đã đăng nhập
- Nếu chưa đăng ký Organizer, sẽ bị redirect về home với thông báo
- Admin luôn có quyền truy cập dù chưa đăng ký Organizer

## Files đã cập nhật

1. **`Web/src/components/layout/Header.jsx`**
   - Thêm import `Camera` icon
   - Thêm link "Soát vé sự kiện" vào dropdown

2. **`Web/src/App.jsx`**
   - Import `OrganizerTicketScanner` component
   - Thêm 2 routes: `/scanner` và `/ticket-scanner`

## Test

1. Đăng nhập với tài khoản đã đăng ký Organizer
2. Click vào User icon
3. Thấy nút "Soát vé sự kiện" màu xanh
4. Click vào → Chuyển đến trang scanner
5. Chọn sự kiện và bắt đầu quét vé
