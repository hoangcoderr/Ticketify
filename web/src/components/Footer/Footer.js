import React from 'react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        {/* Top section - 3 columns */}
        <div className="footer-top">
          <div className="footer-column">
            <h3 className="footer-title">Hotline</h3>
            <div className="contact-info">
              <div className="contact-item">
                <span className="contact-value">Thứ 2 - Chủ Nhật (8:00 - 23:00)</span>
                <span className="contact-phone">1900.6408</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">Email</span>
                <span className="contact-value">support@ticketbox.vn</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">Văn phòng chính</span>
                <span className="contact-value">Tầng 12, Tòa nhà Viettel, 285 Cách Mạng Tháng Tám, Phường Hòa Hưng, TP. Hồ Chí Minh</span>
              </div>
            </div>
          </div>

          <div className="footer-column">
            <h3 className="footer-title">Dành cho Khách hàng</h3>
            <ul className="footer-links">
              <li><a href="#">Điều khoản sử dụng cho khách hàng</a></li>
            </ul>
            <h3 className="footer-title" style={{ marginTop: '24px' }}>Dành cho Ban Tổ chức</h3>
            <ul className="footer-links">
              <li><a href="#">Điều khoản sử dụng cho ban tổ chức</a></li>
            </ul>
          </div>

          <div className="footer-column">
            <h3 className="footer-title">Về công ty chúng tôi</h3>
            <ul className="footer-links">
              <li><a href="#">Quy chế hoạt động</a></li>
              <li><a href="#">Chính sách bảo mật thông tin</a></li>
              <li><a href="#">Cơ chế giải quyết tranh chấp/ khiếu nại</a></li>
              <li><a href="#">Chính sách đổi trả và kiểm hàng</a></li>
              <li><a href="#">Điều kiện vận chuyển và giao nhận</a></li>
              <li><a href="#">Phương thức thanh toán</a></li>
            </ul>
          </div>
        </div>

        {/* Middle section - Apps */}
        <div className="footer-middle">
          <div className="app-section">
            <h3 className="footer-title">Ứng dụng Ticketbox</h3>
            <div className="app-buttons">
              <a href="#" className="app-badge">
                <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" />
              </a>
              <a href="#" className="app-badge">
                <img src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg" alt="App Store" />
              </a>
            </div>
          </div>

          <div className="app-section">
            <h3 className="footer-title">Ứng dụng check-in cho Ban tổ chức</h3>
            <div className="app-buttons">
              <a href="#" className="app-badge">
                <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Google Play" />
              </a>
              <a href="#" className="app-badge">
                <img src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg" alt="App Store" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
