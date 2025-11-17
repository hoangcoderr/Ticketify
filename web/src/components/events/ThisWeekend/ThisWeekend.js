import React, { useState, useRef, useEffect } from 'react';
import '../../../styles/events/ThisWeekend/ThisWeekend.css';

function ThisWeekend({ events = [], loading = false, onEventClick, onRerouteClick }) {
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
    <div className="this-weekend-section">
      <div className="this-weekend-header">
        <div className="this-weekend-tabs">
          <button className="tab-button active">Cuối tuần này</button>
          <button className="tab-button">Tháng này</button>
        </div>
        <div className="this-weekend-reroute" onClick={onRerouteClick}>
          <span className="reroute-text">Xem thêm</span>
          <div className="reroute-arrow">›</div>
        </div>
      </div>
      <div className="this-weekend-container">
        <div className="this-weekend-grid" ref={scrollContainerRef}>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tải sự kiện...</p>
            </div>
          ) : (
            events.map((event) => (
              <div key={event.id} className="this-weekend-card" onClick={() => onEventClick && onEventClick(event)}>
                <div className="this-weekend-image">
                  <img
                    src={event.image}
                    alt={event.title || 'This Weekend Event'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/614x345/666/fff?text=No+Image';
                    }}
                  />
                  {event.status && (
                    <div className={`event-status ${event.status}`}>
                      {event.status === 'happened' ? 'Đã diễn ra' : event.status}
                    </div>
                  )}
                </div>
                <div className="this-weekend-content">
                  <h3 className="this-weekend-event-title">{event.title}</h3>
                  <p className="this-weekend-price">Từ {event.price}</p>
                  <p className="this-weekend-date">📅 {event.date}</p>
                  {event.location && (
                    <p className="this-weekend-location">�� {event.location}</p>
                  )}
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

export default ThisWeekend;
