import React from "react";
import AuthModal from "./AuthModal";

function LoginModal({ isOpen, onClose }) {
  // LoginModal này giờ chỉ là wrapper cho AuthModal
  return <AuthModal isOpen={isOpen} onClose={onClose} initialMode="login" />;
}

export default LoginModal;
