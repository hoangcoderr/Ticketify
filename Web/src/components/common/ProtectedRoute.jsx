import { Navigate } from "react-router-dom";
import { isAuthenticated, getCurrentUser } from "../../services/authService";

/**
 * Protected Route Component
 * Kiểm tra authentication trước khi cho phép truy cập route
 * @param {ReactNode} children - Component con cần được bảo vệ
 * @param {string} requiredRole - Role yêu cầu ('user', 'admin', hoặc undefined cho tất cả)
 */
function ProtectedRoute({ children, requiredRole }) {
  // Kiểm tra user đã đăng nhập chưa
  if (!isAuthenticated()) {
    // Redirect về trang chủ và hiển thị login modal
    return <Navigate to="/" replace state={{ showLoginModal: true }} />;
  }

  // Nếu yêu cầu role cụ thể, kiểm tra role của user
  if (requiredRole) {
    const currentUser = getCurrentUser();

    if (currentUser.role !== requiredRole) {
      // Nếu không đúng role, redirect về trang chủ
      return <Navigate to="/" replace />;
    }
  }

  // Nếu đã đăng nhập và có đúng role, render children
  return children;
}

export default ProtectedRoute;
