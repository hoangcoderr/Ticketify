import React, { useState, useEffect } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import ForgotPasswordForm from './ForgotPasswordForm';
import '../../styles/auth/AuthModal.css';

function AuthModal({ isOpen, onClose, initialMode = 'login' }) {
  const [currentMode, setCurrentMode] = useState(initialMode);

  // Reset về initialMode khi modal mở
  useEffect(() => {
    if (isOpen) {
      setCurrentMode(initialMode);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchToLogin = () => setCurrentMode('login');
  const switchToRegister = () => setCurrentMode('register');
  const switchToForgotPassword = () => setCurrentMode('forgot-password');

  // Function để lấy title
  const getTitle = () => {
    switch (currentMode) {
      case 'register': return 'Đăng ký tài khoản';
      case 'forgot-password': return 'Quên mật khẩu';
      default: return 'Đăng nhập';
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2>{getTitle()}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
          
          {/* Mascot chỉ hiển thị cho login */}
          {currentMode === 'login' && (
            <div className="mascot">
              <div className="dog-face">
                <div className="ears">
                  <div className="ear left"></div>
                  <div className="ear right"></div>
                </div>
                <div className="face">
                  <div className="eyes">
                    <div className="eye left"></div>
                    <div className="eye right"></div>
                  </div>
                  <div className="nose"></div>
                  <div className="mouth"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Form Content */}
        {currentMode === 'login' && (
          <LoginForm 
            onClose={onClose}
            onSwitchToRegister={switchToRegister}
            onSwitchToForgotPassword={switchToForgotPassword}
          />
        )}
        
        {currentMode === 'register' && (
          <RegisterForm 
            onClose={onClose}
            onSwitchToLogin={switchToLogin}
          />
        )}

        {currentMode === 'forgot-password' && (
          <ForgotPasswordForm 
            onClose={onClose}
            onSwitchToLogin={switchToLogin}
          />
        )}
      </div>
    </div>
  );
}

export default AuthModal;