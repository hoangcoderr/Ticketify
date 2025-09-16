import React, { useState } from 'react'
import Logo from "../assets/header-logo-white.png";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import AuthModal from './auth/AuthModal';
function Navbar() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const openLoginModal = () => {
    setAuthMode('login');
    setIsAuthModalOpen(true);
  };

  const openRegisterModal = () => {
    setAuthMode('register');
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };
  return (
    <div className="navbar">
      <div className='leftside'>
        <img src={Logo} alt="Ticketbox Logo" />
      </div>
      
      <div className='center-search'>
        <div className='search-container'>
          <input 
            type="text" 
            className='search-input' 
            placeholder="Bạn tìm gì hôm nay?"
          />
          <button className='search-button'>Tìm kiếm</button>
        </div>
      </div>
      
      <div className='rightside'>
        <Link to="/" className='create-event-btn'>Tạo sự kiện</Link>
        
        <div className='tickets-section'>
          <div className='tickets-icon'>🎫</div>
          <Link to="/">Vé của tôi</Link>
        </div>
        
      <div className='auth-section'>
  <button onClick={openLoginModal} className='auth-link'>Đăng nhập</button>
  <span className='divider'>|</span>
  <button onClick={openRegisterModal} className='auth-link'>Đăng ký</button>
</div>
        
        <button className='user-menu'>⌄</button>
      </div>
      
       <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        initialMode={authMode}
      />

    


    </div>
  )
}

export default Navbar