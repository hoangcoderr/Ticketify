import React from 'react';
import LoginForm from './LoginForm';
import '../../styles/auth/LoginModal.css';

function LoginModal({ isOpen, onClose }) {


  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Đăng nhập</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {/* Form CHỈ HIỂN THỊ */}
        <LoginForm onClose={onClose} />  {/* ← BỎ onSubmit */}
      </div>
    </div>
  );
}

export default LoginModal;