import React, { useState } from 'react';
import '../../styles/auth/LoginForm.css';

function LoginForm({ onClose, onSwitchToRegister, onSwitchToForgotPassword }) {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleGoogleLogin = () => {
    // Chỉ hiển thị
  };

  return (
    <div className="login-form-container">
      {/* Form */}
      <div className="login-form">
        <div className="input-group">
          <input
            type="email"
            placeholder="Nhập email hoặc số điện thoại"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
          <span className="input-icon">ℹ️</span>
        </div>

        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Nhập mật khẩu"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
          <button 
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

       


<button 
  type="button" 
  className="submit-btn" 
  onClick={() => {}} // ← THÊM onClick rỗng
>
  Tiếp tục
</button>
    


      </div>

      {/* Links */}
      <div className="form-links">
        <span className="forgot-link" onClick={onSwitchToForgotPassword}>Quên mật khẩu?</span>
        <div className="register-section">
          <span>Chưa có tài khoản? </span>
          <span className="register-link" onClick={onSwitchToRegister}>Tạo tài khoản ngay</span>
        </div>
        <div className="divider">Hoặc</div>
      </div>

      {/* Google Login */}
      <button type="button" className="google-btn" onClick={handleGoogleLogin}>
        <div className="google-icon">G</div>
        Sign in with Google
      </button>
    </div>
  );
}

export default LoginForm;