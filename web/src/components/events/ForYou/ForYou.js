import React, { useState, useRef, useEffect } from 'react';
import '../../../styles/events/ForYou/ForYou.css';

function ForYou({ events = [], loading = false, onEventClick, onRerouteClick }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef(null);

  // Kiểm tra khả năng scroll
  const checkScrollability = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  // Kiểm tra khi component mount và khi events thay đổi
  useEffect(() => {
    checkScrollability();
  }, [events]);

  // Kiểm tra khi scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScrollability);
      return () => container.removeEventListener('scroll', checkScrollability);
    }
  }, []);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -310, // 300px card width + 10px gap
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 310, // 300px card width + 10px gap
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="for-you-section">
      <div className="for-you-header">
        <h2 className="for-you-title">Dành cho bạn</h2>
        <div className="for-you-reroute" onClick={onRerouteClick}>
          <span className="reroute-text">Xem tất cả</span>
          <div className="reroute-arrow">›</div>
        </div>
      </div>
      <div className="for-you-container">
        <div className="for-you-grid" ref={scrollContainerRef}>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tải sự kiện...</p>
            </div>
          ) : (
            events.map((event) => (
              <div key={event.id} className="for-you-card" onClick={() => onEventClick && onEventClick(event)}>
                <div className="for-you-image">
                  <img
                    src={event.image}
                    alt={event.title || 'For You Event'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/614x345/666/fff?text=No+Image';
                    }}
                  />
                </div>
                <div className="for-you-content">
                  <h3 className="for-you-event-title">{event.title}</h3>
                  <p className="for-you-price">Từ {event.price}</p>
                  <p className="for-you-date">📅 {event.date}</p>
                </div>
              </div>
            ))
          )}
        </div>
        {/* Navigation arrows - chỉ hiển thị khi cần */}
        {canScrollLeft && (
          <button className="nav-arrow nav-arrow-left" onClick={scrollLeft}>‹</button>
        )}
        {canScrollRight && (
          <button className="nav-arrow nav-arrow-right" onClick={scrollRight}>›</button>
        )}
      </div>
    </div>
  );
}

export default ForYou;
