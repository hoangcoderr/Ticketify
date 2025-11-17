---
applyTo: [".github/workflows/*.yml", ".github/workflows/*.yaml"]
---

# Hướng dẫn cho DevOps - GitHub Actions

- **Quy trình CI/CD**:
  - **Backend (Java)**: Workflow cần bao gồm các bước: Checkout code -> Setup JDK -> Build với Maven/Gradle -> Chạy unit tests -> Build Docker image -> Đẩy image lên Docker Hub/GitHub Packages.
  - **Frontend (React)**: Workflow cần bao gồm các bước: Checkout code -> Setup Node.js -> Cài đặt dependencies (`npm install`) -> Chạy tests -> Build ứng dụng (`npm run build`).
- **Tách biệt môi trường**: Sử dụng GitHub Environments và Secrets để quản lý biến môi trường cho các môi trường khác nhau (dev, staging, production).
- **Tối ưu hóa**: Sử dụng cache cho Maven/NPM dependencies để tăng tốc độ build.