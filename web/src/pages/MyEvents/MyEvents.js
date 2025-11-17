import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RippleButton from '../../components/common/RippleButton';
import './MyEvents.css';

function MyEvents() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="my-events">
      <div className="my-events-layout">
        {/* Sidebar */}
        <div className="events-sidebar">
          <div className="organizer-header">
            <div className="organizer-icon">📅</div>
            <h2>Organizer Center</h2>
          </div>

          <div className="sidebar-menu">
            <div className="menu-item active">
              <span className="menu-icon">📅</span>
              <span>Sự kiện của tôi</span>
            </div>
            <div className="menu-item" onClick={() => navigate('/reports')}>
              <span className="menu-icon">📊</span>
              <span>Quản lý báo cáo</span>
            </div>
            <div className="menu-item">
              <span className="menu-icon">📋</span>
              <span>Điều khoản cho Ban tổ chức</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="events-main">
          <div className="events-header">
            <h1>Sự kiện của tôi</h1>
          </div>

          {/* Search Bar */}
          <div className="search-section">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input 
                type="text" 
                placeholder="Tìm kiếm sự kiện"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <RippleButton className="search-btn">Tìm kiếm</RippleButton>
          </div>

          {/* Tabs */}
          <div className="events-tabs">
            <RippleButton 
              className={`tab-btn ${activeTab === 'upcoming' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('upcoming')}
            >
              Sắp tới
            </RippleButton>
            <RippleButton 
              className={`tab-btn ${activeTab === 'past' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('past')}
            >
              Đã qua
            </RippleButton>
            <RippleButton 
              className={`tab-btn ${activeTab === 'pending' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('pending')}
            >
              Chờ duyệt
            </RippleButton>
            <RippleButton 
              className={`tab-btn ${activeTab === 'draft' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('draft')}
            >
              Nháp
            </RippleButton>
          </div>

          {/* Empty State */}
          <div className="events-content">
            <div className="empty-state">
              <div className="empty-icon">🎩</div>
              <p className="empty-text">Chưa có sự kiện nào</p>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Event Manager Promo */}
        <div className="events-right-sidebar">
          <div className="promo-card">
            <div className="promo-header">
              <span className="promo-icon">📢</span>
              <h3>Ticketbox Event Manager</h3>
            </div>
            <div className="promo-content">
              <h4>Quản lý<br/>người tham gia sự kiện</h4>
              <div className="app-screenshots">
                {/* Placeholder for app screenshots */}
                <div className="screenshot-placeholder">📱</div>
              </div>
              <div className="download-section">
                <p>Tải ứng dụng Ticketbox Event Manager</p>
                <div className="qr-code">
                  <div className="qr-placeholder">QR</div>
                </div>
                <div className="store-buttons">
                  <RippleButton className="store-btn google-play ripple-dark">
                    <span>▶</span> Google Play
                  </RippleButton>
                  <RippleButton className="store-btn app-store ripple-dark">
                    <span>🍎</span> App Store
                  </RippleButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyEvents;



