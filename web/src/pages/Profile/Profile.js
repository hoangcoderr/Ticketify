import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RippleButton from '../../components/common/RippleButton';
import './Profile.css';

function Profile() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: 'code code',
    phonePrefix: '+84',
    phone: '',
    email: '',
    birthday: '',
    gender: 'male'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Thông tin đã được cập nhật!');
  };

  return (
    <div className="profile-page">
      {/* Breadcrumb */}
      <div className="profile-breadcrumb">
        <span onClick={() => navigate('/')} style={{cursor: 'pointer'}}>Trang chủ</span>
        <span className="breadcrumb-arrow">›</span>
        <span>Cài đặt tài khoản</span>
        <span className="breadcrumb-arrow">›</span>
        <span>Thông tin tài khoản</span>
      </div>

      <div className="profile-layout">
        {/* Sidebar */}
        <div className="profile-sidebar">
          <div className="profile-account-section">
            <div className="profile-avatar-circle">A</div>
            <div className="profile-account-info">
              <div className="profile-account-label">Tài khoản của</div>
              <div className="profile-account-name">code code</div>
            </div>
          </div>

          <div className="profile-sidebar-menu">
            <div className="profile-menu-item">
              <span className="profile-menu-icon">👤</span>
              <span>Cài đặt tài khoản</span>
            </div>
            <div className="profile-menu-item profile-submenu-item active" style={{cursor: 'default'}}>
              <span>Thông tin tài khoản</span>
            </div>
            <div className="profile-menu-item" onClick={() => navigate('/my-tickets')}>
              <span className="profile-menu-icon">🎫</span>
              <span>Vé của tôi</span>
            </div>
            <div className="profile-menu-item" onClick={() => navigate('/my-events')}>
              <span className="profile-menu-icon">📅</span>
              <span>Sự kiện của tôi</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="profile-main">
          <div className="profile-header">
            <h1>Thông tin tài khoản</h1>
          </div>

          <form onSubmit={handleSubmit} className="profile-form">
            <div className="profile-avatar-section">
              <div className="profile-avatar-large">
                <div className="avatar-letter">A</div>
                <button type="button" className="avatar-upload-btn">
                  📷
                </button>
              </div>
              <p className="profile-info-text">
                Cung cấp thông tin chính xác sẽ hỗ trợ bạn trong<br/>
                quá trình mua vé, hoặc khi cần xác thực vé
              </p>
            </div>

            <div className="profile-form-group">
              <label>Họ và tên</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleInputChange}
                placeholder="code code"
              />
            </div>

            <div className="profile-form-group">
              <label>Số điện thoại</label>
              <div className="phone-input-group">
                <select 
                  name="phonePrefix"
                  value={formData.phonePrefix}
                  onChange={handleInputChange}
                  className="phone-prefix"
                >
                  <option value="+84">+84</option>
                  <option value="+1">+1</option>
                  <option value="+86">+86</option>
                </select>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Nhập ở đây"
                  className="phone-input"
                />
              </div>
            </div>

            <div className="profile-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Nhập ở đây"
              />
            </div>

            <div className="profile-form-group">
              <label>Ngày tháng năm sinh</label>
              <input
                type="date"
                name="birthday"
                value={formData.birthday}
                onChange={handleInputChange}
                placeholder="Nhập ở đây"
              />
            </div>

            <div className="profile-form-group">
              <label>Giới tính</label>
              <div className="gender-options">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={formData.gender === 'male'}
                    onChange={handleInputChange}
                  />
                  <span className="radio-label">Nam</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={formData.gender === 'female'}
                    onChange={handleInputChange}
                  />
                  <span className="radio-label">Nữ</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value="other"
                    checked={formData.gender === 'other'}
                    onChange={handleInputChange}
                  />
                  <span className="radio-label">Khác</span>
                </label>
              </div>
            </div>

            <RippleButton type="submit" className="profile-submit-btn">
              Hoàn thành
            </RippleButton>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;
