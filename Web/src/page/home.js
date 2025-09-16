import React from 'react';
import '../styles/Home.css';

function Home() {
  return (
    <div className="home-container">
      <div className="hero-content">
        <h1 className="hero-title">Chào mừng đến với Ticketbox</h1>
        <p className="hero-subtitle">Khám phá những sự kiện tuyệt vời nhất của thành phố</p>
        <button className="cta-button">Khám phá ngay</button>
      </div>
      
      <div className="floating-cards">
        <div className="card">🎵 Nhạc sống</div>
        <div className="card">🎭 Sân khấu & Nghệ thuật</div>
        <div className="card">⚽ Thể thao</div>
      </div>
    </div>
  );
}

export default Home;