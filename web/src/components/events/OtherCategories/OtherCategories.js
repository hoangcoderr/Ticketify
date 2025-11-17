import React, { useState, useRef, useEffect } from 'react';
import '../../../styles/events/OtherCategories/OtherCategories.css';

function OtherCategories({ events = [], loading = false, onEventClick, onRerouteClick }) {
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
    <div className="other-categories-section">
      <div className="other-categories-header">
        <h2 className="other-categories-title">Thể loại khác</h2>
        <div className="other-categories-reroute" onClick={onRerouteClick}>
          <span className="reroute-text">Xem thêm</span>
          <div className="reroute-arrow">›</div>
        </div>
      </div>
      <div className="other-categories-container">
        <div className="other-categories-grid" ref={scrollContainerRef}>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tải sự kiện...</p>
            </div>
          ) : (
            events.map((event) => (
              <div key={event.id} className="other-categories-card" onClick={() => onEventClick && onEventClick(event)}>
                <div className="other-categories-image">
                  <img
                    src={event.image}
                    alt={event.title || 'Other Category Event'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/614x345/666/fff?text=No+Image';
                    }}
                  />
                </div>
                <div className="other-categories-info">
                  <h3 className="event-title">{event.title}</h3>
                  <p className="event-price">Từ {event.price}</p>
                  <p className="event-date">📅 {event.date}</p>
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

export default OtherCategories;
