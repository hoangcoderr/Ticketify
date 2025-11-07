import React, { useState } from "react";
import RippleButton from "../common/RippleButton";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Chrome,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { register } from "../../services/authService";

function RegisterForm({ onClose, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
      });

      setSuccess(true);
      // Chuyển sang login sau 2 giây
      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
    } catch (err) {
      setError(err.message || "Đăng ký thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    // Chỉ hiển thị, không có logic
  };

  // Password validation
  const passwordRequirements = [
    {
      text: "Từ 8 - 32 ký tự",
      valid: formData.password.length >= 8 && formData.password.length <= 32,
    },
    {
      text: "Bao gồm chữ thường và số",
      valid: /[a-z]/.test(formData.password) && /[0-9]/.test(formData.password),
    },
    {
      text: "Bao gồm ký tự đặc biệt (!,$,@,%,...)",
      valid: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
    },
    {
      text: "Có ít nhất 1 ký tự in hoa",
      valid: /[A-Z]/.test(formData.password),
    },
  ];

  const isPasswordValid = passwordRequirements.every((req) => req.valid);
  const passwordsMatch =
    formData.password &&
    formData.confirmPassword &&
    formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(""); // Clear error when user types
  };

  return (
    <div className="p-6 space-y-6">
      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
          <CheckCircle2 className="w-5 h-5 text-green-500" />
          <p className="text-sm text-green-400">
            Đăng ký thành công! Đang chuyển sang đăng nhập...
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Google Button */}
      <RippleButton
        className="w-full py-3.5 bg-white hover:bg-gray-100 text-gray-800 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
        onClick={handleGoogleSignup}
      >
        <Chrome className="w-5 h-5 text-red-500" />
        <span>Đăng ký với Google</span>
      </RippleButton>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-700"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-500">
            Hoặc đăng ký với email
          </span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Input */}
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors">
            <Mail className="w-5 h-5" />
          </div>
          <input
            type="email"
            name="email"
            placeholder="Email của bạn"
            value={formData.email}
            onChange={handleChange}
            required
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
            name="password"
            placeholder="Mật khẩu"
            value={formData.password}
            onChange={handleChange}
            required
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

        {/* Confirm Password Input */}
        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors">
            <Lock className="w-5 h-5" />
          </div>
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Xác nhận mật khẩu"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            className="w-full pl-12 pr-12 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-gray-800 transition-all outline-none"
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-green-500 transition-colors"
          >
            {showConfirmPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Password Requirements */}
        {formData.password && (
          <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4 space-y-2">
            <div
              className={`text-sm font-semibold ${
                isPasswordValid ? "text-green-500" : "text-red-400"
              }`}
            >
              {isPasswordValid ? "✓ Mật khẩu hợp lệ" : "Yêu cầu mật khẩu:"}
            </div>
            {passwordRequirements.map((req, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                {req.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                )}
                <span
                  className={req.valid ? "text-green-400" : "text-gray-400"}
                >
                  {req.text}
                </span>
              </div>
            ))}
            {formData.confirmPassword && (
              <div className="flex items-center gap-2 text-sm pt-1 border-t border-gray-700">
                {passwordsMatch ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <span className="text-green-400">Mật khẩu khớp</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    <span className="text-gray-400">Mật khẩu không khớp</span>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <RippleButton
          type="submit"
          className={`w-full py-3.5 font-semibold rounded-xl shadow-lg transition-all duration-300 ${
            isPasswordValid && passwordsMatch && formData.email && !loading
              ? "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white shadow-green-500/30 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]"
              : "bg-gray-700 text-gray-500 cursor-not-allowed"
          }`}
          disabled={
            !(isPasswordValid && passwordsMatch && formData.email) || loading
          }
        >
          {loading ? "Đang đăng ký..." : "Đăng ký"}
        </RippleButton>
      </form>

      {/* Login Link */}
      <div className="text-center">
        <span className="text-gray-400 text-sm">Đã có tài khoản? </span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-sm text-green-500 hover:text-green-400 font-semibold transition-colors"
        >
          Đăng nhập ngay
        </button>
      </div>
    </div>
  );
}

export default RegisterForm;
