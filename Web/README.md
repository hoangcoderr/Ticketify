# TicketBox - Hệ thống Quản lý Vé Sự kiện

Dự án React sử dụng Vite để xây dựng ứng dụng web quản lý vé sự kiện.

## Yêu cầu hệ thống

- **Node.js**: phiên bản 14.x trở lên (khuyến nghị 16.x hoặc 18.x)
- **npm**: đi kèm với Node.js hoặc có thể cài đặt riêng

## Hướng dẫn cài đặt và chạy

### Bước 1: Kiểm tra Node.js và npm

Mở terminal/command prompt và chạy lệnh sau để kiểm tra:

```bash
node --version
npm --version
```

Nếu chưa có Node.js, vui lòng tải và cài đặt từ [nodejs.org](https://nodejs.org/)

### Bước 2: Cài đặt các thư viện cần thiết

Mở terminal/command prompt tại thư mục dự án và chạy:

```bash
npm install
```

Lệnh này sẽ cài đặt tất cả các dependencies được liệt kê trong `package.json`.

### Bước 3: Chạy ứng dụng ở chế độ phát triển (Development)

Sau khi cài đặt xong, chạy lệnh:

```bash
npm run dev
```

Ứng dụng sẽ tự động:
- Khởi động server phát triển
- Mở trình duyệt tại `http://localhost:3000`
- Tự động reload khi bạn thay đổi code

Để dừng server, nhấn `Ctrl + C` trong terminal.

## Các lệnh khác

### Build cho Production

Để tạo bản build tối ưu cho production:

```bash
npm run build
```

Kết quả sẽ được lưu trong thư mục `dist/`

### Xem trước bản build

Sau khi build, bạn có thể xem trước bản build:

```bash
npm run preview
```

## Cấu trúc dự án

```
ticketbox-main/
├── src/                    # Mã nguồn chính
│   ├── components/        # Các component React
│   ├── pages/             # Các trang chính
│   ├── services/          # API services
│   ├── utils/             # Utilities và helpers
│   └── assets/            # Hình ảnh và tài nguyên
├── public/                # File tĩnh
├── package.json           # Cấu hình dependencies
├── vite.config.js         # Cấu hình Vite
└── tailwind.config.js     # Cấu hình Tailwind CSS
```

## Công nghệ sử dụng

- **React 18**: Framework UI
- **Vite**: Build tool và dev server
- **React Router**: Điều hướng trang
- **Tailwind CSS**: Styling
- **Framer Motion**: Animation
- **GSAP**: Animation nâng cao
- **Lucide React**: Icon library

## Lưu ý

- Port mặc định: `3000` (có thể thay đổi trong `vite.config.js`)
- Nếu port 3000 đã được sử dụng, Vite sẽ tự động chọn port khác
- Đảm bảo bạn đã cài đặt đầy đủ dependencies trước khi chạy

## Gặp vấn đề?

Nếu gặp lỗi khi cài đặt hoặc chạy:

1. Xóa thư mục `node_modules` và file `package-lock.json`
2. Chạy lại `npm install`
3. Kiểm tra phiên bản Node.js (nên dùng phiên bản LTS)
