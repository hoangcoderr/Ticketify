import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import ForgotPasswordForm from "./ForgotPasswordForm";
import { X } from "lucide-react";
import Logo from "@/assets/logo-ticket.png";

function AuthModal({ isOpen, onClose, initialMode = "login", onLoginSuccess }) {
  const [currentMode, setCurrentMode] = useState(initialMode);
  const [modalRoot, setModalRoot] = useState(null);

  useEffect(() => {
    // Gán modal-root sau khi DOM đã sẵn sàng
    const root = document.getElementById("modal-root");
    setModalRoot(root);

    if (isOpen) {
      setCurrentMode(initialMode);
      document.body.style.overflow = "hidden"; // ngăn scroll nền
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen, initialMode]);

  if (!isOpen || !modalRoot) return null;

  const switchToLogin = () => setCurrentMode("login");
  const switchToRegister = () => setCurrentMode("register");
  const switchToForgotPassword = () => setCurrentMode("forgot-password");

  const getTitle = () => {
    switch (currentMode) {
      case "register":
        return "Tạo tài khoản mới";
      case "forgot-password":
        return "Khôi phục mật khẩu";
      default:
        return "Đăng nhập";
    }
  };

  const getSubtitle = () => {
    switch (currentMode) {
      case "register":
        return "Tham gia Ticketify để khám phá nhiều sự kiện hấp dẫn";
      case "forgot-password":
        return "Nhập email để nhận liên kết đặt lại mật khẩu";
      default:
        return "Chào mừng bạn quay lại với Ticketify";
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-gradient-to-b from-gray-900 via-gray-850 to-gray-950 rounded-2xl shadow-2xl border border-gray-700/50 animate-slideUp overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nền trang trí nhẹ */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-indigo-500/5 pointer-events-none"></div>

        {/* Header */}
        <div className="relative pt-8 pb-5 px-6 text-center">
          {/* Nút đóng */}
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-gray-800/60 hover:bg-gray-700/60 transition-all duration-200 hover:rotate-90 group border border-gray-600/30"
            onClick={onClose}
          >
            <X className="w-5 h-5 text-gray-300 group-hover:text-white group-hover:scale-110 transition-all" />
          </button>

          {/* Logo */}
          <div className="flex justify-center mb-3">
            <div className="relative">
              <div className="rounded-full bg-gray-800/50 p-2 shadow-md">
                <img src={Logo} alt="Ticketify Logo" className="h-10 w-auto" />
              </div>
            </div>
          </div>

          {/* Tiêu đề & phụ đề */}
          <h2 className="text-2xl font-semibold text-white tracking-tight">
            {getTitle()}
          </h2>
          <p className="text-sm text-gray-400 mt-1 leading-relaxed">
            {getSubtitle()}
          </p>
        </div>

        {/* Đường chia */}
        <div className="relative px-6">
          <div className="h-px bg-gradient-to-r from-transparent via-gray-700/80 to-transparent"></div>
        </div>

        {/* Form */}
        <div className="relative">
          {currentMode === "login" && (
            <LoginForm
              onClose={onClose}
              onSwitchToRegister={switchToRegister}
              onSwitchToForgotPassword={switchToForgotPassword}
              onLoginSuccess={onLoginSuccess}
            />
          )}
          {currentMode === "register" && (
            <RegisterForm onClose={onClose} onSwitchToLogin={switchToLogin} />
          )}
          {currentMode === "forgot-password" && (
            <ForgotPasswordForm
              onClose={onClose}
              onSwitchToLogin={switchToLogin}
            />
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, modalRoot);
}

export default AuthModal;
