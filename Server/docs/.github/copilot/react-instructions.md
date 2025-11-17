---
applyTo: ["frontend/**/*.js", "frontend/**/*.jsx", "frontend/**/*.ts", "frontend/**/*.tsx"]
---

# Hướng dẫn cho Frontend - ReactJS

- **Cấu trúc component**: Sử dụng function components với React Hooks. Mỗi component nên có một mục đích duy nhất.
- **Quản lý state**: Sử dụng React Context hoặc Redux Toolkit để quản lý state toàn cục. Hạn chế sử dụng state local cho những trạng thái không cần chia sẻ.
- **Styling**: Ưu tiên sử dụng CSS Modules hoặc styled-components để tránh xung đột style.
- **Gọi API**: Sử dụng `axios` hoặc `fetch` để tương tác với API backend. Tạo một service API riêng để quản lý các request.
- **Routing**: Sử dụng `react-router-dom` để quản lý điều hướng trong ứng dụng.