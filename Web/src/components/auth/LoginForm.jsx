import React, { useState } from "react";
import RippleButton from "../common/RippleButton";
import { Mail, Lock, Eye, EyeOff, Chrome, AlertCircle } from "lucide-react";
import { login, getGoogleAuthUrl } from "../../services/authService";

function LoginForm({
  onClose,
  onSwitchToRegister,
  onSwitchToForgotPassword,
  onLoginSuccess,
}) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(formData.email, formData.password);
      // Gọi callback để cập nhật UI
      if (onLoginSuccess) {
        onLoginSuccess(user);
      }
      // Chỉ đóng modal khi đăng nhập thành công
      onClose();
    } catch (err) {
      // Khi thất bại, giữ modal mở và hiển thị lỗi
      setError(err.message || "Đăng nhập thất bại!");
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    try {
      // Generate Google OAuth URL
      const googleAuthUrl = getGoogleAuthUrl();
      
      console.log("Redirecting to Google OAuth:", googleAuthUrl);
      
      // Redirect to Google
      window.location.href = googleAuthUrl;
    } catch (error) {
      console.error("Error generating Google OAuth URL:", error);
      setError("Không thể kết nối đến Google. Vui lòng thử lại!");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-6">
      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Form */}
      <div className="space-y-4">
        {/* Email Input */}
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors">
            <Mail className="w-5 h-5" />
          </div>
          <input
            type="email"
            placeholder="Email hoặc số điện thoại"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="w-full pl-12 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-gray-800 transition-all outline-none"
          />
        </div>

        {/* Password Input */}
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors">
            <Lock className="w-5 h-5" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Mật khẩu"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="w-full pl-12 pr-12 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-gray-800 transition-all outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-500 transition-colors"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Forgot Password Link */}
        <div className="text-right">
          <button
            type="button"
            onClick={onSwitchToForgotPassword}
            className="text-sm text-gray-400 hover:text-green-500 transition-colors"
          >
            Quên mật khẩu?
          </button>
        </div>

        {/* Login Button */}
        <RippleButton
          type="submit"
          disabled={loading || !formData.email || !formData.password}
          className={`w-full py-3.5 font-semibold rounded-xl shadow-lg transition-all duration-300 ${
            loading || !formData.email || !formData.password
              ? "bg-gray-700 text-gray-500 cursor-not-allowed"
              : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white shadow-green-500/30 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]"
          }`}
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </RippleButton>
      </div>

      {/* Register Link */}
      <div className="text-center">
        <span className="text-gray-400 text-sm">Chưa có tài khoản? </span>
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-sm text-green-500 hover:text-green-400 font-semibold transition-colors"
        >
          Đăng ký ngay
        </button>
      </div>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-500">
            Hoặc tiếp tục với
          </span>
        </div>
      </div>

      {/* Google Login */}
      <RippleButton
        type="button"
        className="w-full py-3.5 bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
        onClick={handleGoogleLogin}
      >
        <Chrome className="w-5 h-5 text-red-500" />
        <span>Google</span>
      </RippleButton>
    </form>
  );
}

export default LoginForm;
