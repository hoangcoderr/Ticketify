import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Subnavbar.css';  

function Subnavbar() {
  const location = useLocation();
  const isCreateEventPage = location.pathname === '/create-event';
  
  // Ẩn Subnavbar trên trang create-event (trang này có layout riêng)
  if (isCreateEventPage) {
    return null;
  }
  
  return (
    <div className="Subnavbar">
      <Link to="/search?category=nhac-song">Nhạc sống</Link>
      <Link to="/search?category=san-khau">Sân khấu & Nghệ thuật</Link>
      <Link to="/search?category=the-thao">Thể Thao</Link>
      <Link to="/search?category=khac">Khác</Link>
    </div>
  );
}

export default Subnavbar;