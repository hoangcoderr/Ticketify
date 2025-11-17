import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketService } from '../../services/ticketService';
import { formatters } from '../../utils/formatters';
import emptyTicketImage from '../../assets/download.png';
import RippleButton from '../../components/common/RippleButton';
import './MyTickets.css';

function MyTickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [activeSubTab, setActiveSubTab] = useState('upcoming');

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async () => {
    try {
      setLoading(true);
      const response = await ticketService.getMyTickets();
      setTickets(response.data || []);
    } catch (error) {
      console.error('Error fetching tickets:', error);
      setError('Không thể tải danh sách vé. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="my-tickets-loading">
        <div className="loading-spinner"></div>
        <p>Đang tải danh sách vé...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-tickets-error">
        <h2>Có lỗi xảy ra</h2>
        <p>{error}</p>
        <RippleButton onClick={fetchMyTickets} className="retry-button">
          Thử lại
        </RippleButton>
      </div>
    );
  }

  return (
    <div className="my-tickets">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <span onClick={() => navigate('/')} style={{cursor: 'pointer'}}>Trang chủ</span>
        <span className="breadcrumb-arrow">›</span>
        <span>Vé của tôi</span>
      </div>

      <div className="my-tickets-layout">
        {/* Sidebar */}
        <div className="sidebar">
          {/* Account Section */}
          <div className="account-section">
            <div className="account-avatar">
              <div className="avatar-circle">A</div>
            </div>
            <div className="account-info">
              <div className="account-label">Tài khoản của</div>
              <div className="account-name">code code</div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="sidebar-menu">
            <div className="menu-item" style={{cursor: 'default'}}>
              <span className="menu-icon">👤</span>
              <span>Cài đặt tài khoản</span>
            </div>
            <div className="menu-item submenu-item" onClick={() => navigate('/profile')}>
              <span>Thông tin tài khoản</span>
            </div>
            <div className="menu-item active" style={{cursor: 'default'}}>
              <span className="menu-icon">🎫</span>
              <span>Vé của tôi</span>
            </div>
            <div className="menu-item" onClick={() => navigate('/my-events')}>
              <span className="menu-icon">📅</span>
              <span>Sự kiện của tôi</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div className="content-header">
            <h1>Vé của tôi</h1>
          </div>

          {/* Main Tabs */}
          <div className="tickets-tabs">
            <RippleButton 
              className={`tab-button ${activeTab === 'all' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('all')}
            >
              Tất cả
            </RippleButton>
            <RippleButton 
              className={`tab-button ${activeTab === 'success' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('success')}
            >
              Thành công
            </RippleButton>
            <RippleButton 
              className={`tab-button ${activeTab === 'processing' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('processing')}
            >
              Đang xử lý
            </RippleButton>
            <RippleButton 
              className={`tab-button ${activeTab === 'cancelled' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveTab('cancelled')}
            >
              Đã hủy
            </RippleButton>
          </div>

          {/* Sub-tabs */}
          <div className="sub-tabs">
            <RippleButton 
              className={`sub-tab ${activeSubTab === 'upcoming' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveSubTab('upcoming')}
            >
              Sắp diễn ra
            </RippleButton>
            <RippleButton 
              className={`sub-tab ${activeSubTab === 'past' ? 'active' : ''} ripple-subtle`}
              onClick={() => setActiveSubTab('past')}
            >
              Đã kết thúc
            </RippleButton>
          </div>

          {/* Tickets Content */}
          <div className="tickets-content">
            <div className="no-tickets">
              <div className="empty-image">
                <img src={emptyTicketImage} alt="Chưa có vé" />
              </div>
              <h3>Bạn chưa có vé nào</h3>
              <RippleButton onClick={() => navigate('/')} className="buy-tickets-btn">
                Mua vé ngay
              </RippleButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyTickets;
