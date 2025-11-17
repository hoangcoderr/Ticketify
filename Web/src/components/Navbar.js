import React, { useState, useRef, useEffect } from 'react'
import Logo from "../assets/header-logo-white.png";
import { Link } from "react-router-dom";
import "../styles/Navbar.css";
import AuthModal from './auth/AuthModal';
import RippleButton from './common/RippleButton';

function Navbar() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  const toggleDropdown = (e) => {
    e.stopPropagation(); // QUAN TRỌNG: Ngăn event bubble lên document
    console.log('Toggle dropdown clicked, current state:', isDropdownOpen); // DEBUG
    setIsDropdownOpen(prev => {
      console.log('Setting dropdown to:', !prev); // DEBUG
      return !prev;
    });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    // Chỉ add listener khi dropdown đang mở
    if (isDropdownOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isDropdownOpen]); // Add dependency

  return (
    <div className="navbar">
      <div className='leftside'>
        <Link to="/">
          <img src={Logo} alt="Ticketbox Logo" />
        </Link>
      </div>
      
      <div className='center-search'>
        <div className='search-container'>
          <input 
            type="text" 
            className='search-input' 
            placeholder="Bạn tìm gì hôm nay?"
          />
          <RippleButton className='search-button'>Tìm kiếm</RippleButton>
        </div>
      </div>
      
      <div className='rightside'>
        {/* Nút Tài khoản - ĐẶT TRƯỚC (Bên trái) nút Tạo sự kiện */}
        <div className='account-dropdown' ref={dropdownRef}>
          <RippleButton 
            className='account-button ripple-subtle' 
            onClick={toggleDropdown} 
            type="button"
          >
            <div className='account-avatar'>A</div>
            <span className='account-name'>Tài khoản</span>
            <span className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}>▼</span>
          </RippleButton>
          
          <div className={`dropdown-menu ${isDropdownOpen ? 'show' : ''}`}>
            <Link to="/my-tickets" className='dropdown-item' onClick={() => setIsDropdownOpen(false)}>
              <span className='dropdown-icon'>🎫</span>
              Vé của tôi
            </Link>
            
            <Link to="/my-events" className='dropdown-item' onClick={() => setIsDropdownOpen(false)}>
              <span className='dropdown-icon'>📅</span>
              Sự kiện của tôi
            </Link>
            
            <Link to="/profile" className='dropdown-item' onClick={() => setIsDropdownOpen(false)}>
              <span className='dropdown-icon'>👤</span>
              Tài khoản của tôi
            </Link>
            
            <div className='dropdown-divider'></div>
            
            <RippleButton className='dropdown-item logout ripple-subtle' type="button" onClick={() => {
              setIsDropdownOpen(false);
              alert('Đăng xuất');
            }}>
              <span className='dropdown-icon'>🚪</span>
              Đăng xuất
            </RippleButton>
          </div>
        </div>

        {/* Nút Tạo sự kiện */}
        <Link to="/create-event" className='create-event-btn'>Tạo sự kiện</Link>
        
        <div className='tickets-section'>
          <div className='tickets-icon'>🎫</div>
          <Link to="/my-tickets">Vé của tôi</Link>
        </div>
        
        <div className='auth-section'>
          <RippleButton onClick={openLoginModal} className='auth-link ripple-subtle'>Đăng nhập</RippleButton>
          <span className='divider'>|</span>
          <RippleButton onClick={openRegisterModal} className='auth-link ripple-subtle'>Đăng ký</RippleButton>
        </div>
        
        <RippleButton className='user-menu ripple-subtle'>⌄</RippleButton>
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