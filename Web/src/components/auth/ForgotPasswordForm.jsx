import { useState } from "react";
import RippleButton from "../common/RippleButton";
import { Mail, ArrowLeft, Send } from "lucide-react";

function ForgotPasswordForm({ onClose, onSwitchToLogin }) {
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = () => {
    if (email) {
      setIsSent(true);
    }
  };

  if (isSent) {
    return (
      <div className="p-6 space-y-6">
        {/* Success Message */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 rounded-full">
            <Send className="w-8 h-8 text-green-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Email đã được gửi!
            </h3>
            <p className="text-gray-400 text-sm">
              Vui lòng kiểm tra hộp thư của bạn tại{" "}
              <span className="text-green-500 font-medium">{email}</span> để đặt
              lại mật khẩu.
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-4">
          <p className="text-gray-400 text-sm">
            💡 Không nhận được email? Kiểm tra trong thư mục spam hoặc thử lại
            sau vài phút.
          </p>
        </div>

        {/* Back to Login */}
        <RippleButton
          type="button"
          className="w-full py-3.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white font-semibold rounded-xl shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          onClick={onSwitchToLogin}
        >
          <ArrowLeft className="w-5 h-5" />
          Quay lại đăng nhập
        </RippleButton>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Description */}
      <div className="text-center space-y-2 pb-2">
        <p className="text-gray-400 text-sm">
          Nhập email hoặc số điện thoại đã đăng ký để nhận link đặt lại mật khẩu
        </p>
      </div>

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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-12 pr-4 py-3.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-gray-800 transition-all outline-none"
          />
        </div>

        {/* Submit Button */}
        <RippleButton
          type="button"
          className={`w-full py-3.5 font-semibold rounded-xl shadow-lg transition-all duration-300 ${
            email
              ? "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white shadow-green-500/30 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]"
              : "bg-gray-700 text-gray-500 cursor-not-allowed"
          }`}
          onClick={handleSubmit}
          disabled={!email}
        >
          Gửi link đặt lại mật khẩu
        </RippleButton>
      </div>

      {/* Back to Login Link */}
      <div className="text-center">
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-sm text-gray-400 hover:text-green-500 transition-colors inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại đăng nhập
        </button>
      </div>
    </div>
  );
}

export default ForgotPasswordForm;
