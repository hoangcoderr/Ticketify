import React, { useState } from 'react';
import RippleButton from '../common/RippleButton';
import '../../styles/auth/ForgotPasswordForm.css';

function ForgotPasswordForm({ onClose, onSwitchToLogin }) {
  const [email, setEmail] = useState('');

  return (
    <div className="forgot-password-form-container">
      {/* Form */}
      <div className="forgot-password-form">
        <div className="input-group">
          <input
            type="email"
            placeholder="Nhập email hoặc số điện thoại"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

       <RippleButton 
  type="button" 
  className="submit-btn" 
  onClick={() => {}}
        >
  Tiếp tục
</RippleButton>
      </div>
    </div>
  );
}

export default ForgotPasswordForm;