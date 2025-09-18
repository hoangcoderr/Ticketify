import React, { useState } from 'react';
import '../../styles/auth/RegisterForm.css';

function RegisterForm({ onClose, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleGoogleSignup = () => {
    // Chỉ hiển thị, không có logic
  };

  return (
    <div className="register-form-container">
      {/* Google Button */}
      <button className="google-btn" onClick={handleGoogleSignup}>
        <div className="google-icon">G</div>
        Sign up with Google
      </button>

      <div className="divider">Hoặc</div>

      {/* Form */}
      <div className="register-form">
        <div className="input-group">
          <input
            type="email"
            placeholder="Nhập email của bạn"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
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

        <div className="input-group">
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Nhập lại mật khẩu"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
          />
          <button 
            type="button"
            className="toggle-password"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {/* Password Requirements */}
        <div className="password-requirements">
          <div className="requirement-title">❌ Mật khẩu chưa hợp lệ</div>
          <div className="requirement-item">❌ Từ 8 - 32 ký tự</div>
          <div className="requirement-item">❌ Bao gồm chữ thường và số</div>
          <div className="requirement-item">❌ Bao gồm ký tự đặc biệt (!,$,@,%,...)</div>
          <div className="requirement-item">❌ Có ít nhất 1 ký tự in hoa</div>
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
        <span>Đã có tài khoản? </span>
        <span className="login-link" onClick={onSwitchToLogin}>Đăng nhập ngay</span>
      </div>
    </div>
  );
}

export default RegisterForm;