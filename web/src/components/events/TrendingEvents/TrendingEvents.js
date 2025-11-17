import React, { useState, useRef, useEffect } from 'react';
import '../../../styles/events/TrendingEvents/TrendingEvents.css';

function TrendingEvents({ events = [], loading = false, onEventClick, onRerouteClick }) {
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
    <div className="trending-events-section">
      <div className="trending-events-header">
        <h2 className="trending-events-title">Sự kiện xu hướng</h2>
        <div className="trending-events-reroute" onClick={onRerouteClick}>
          <span className="reroute-text">Xem tất cả</span>
          <div className="reroute-arrow">›</div>
        </div>
      </div>
      <div className="trending-events-container">
        <div className="trending-events-grid" ref={scrollContainerRef}>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tải sự kiện...</p>
            </div>
          ) : (
            events.map((event) => (
              <div key={event.id} className="trending-event-card" onClick={() => onEventClick && onEventClick(event)}>
                <div className="trending-event-rank">#{event.rank}</div>
                <div className="trending-event-image">
                  <img
                    src={event.image}
                    alt={event.title || 'Trending Event'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/614x345/666/fff?text=No+Image';
                    }}
                  />
                </div>
                <div className="trending-event-content">
                  <h3 className="trending-event-title">{event.title}</h3>
                  <p className="trending-event-subtitle">{event.subtitle}</p>
                  <p className="trending-event-location">{event.location}</p>
                  <p className="trending-event-date">{event.date}</p>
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

export default TrendingEvents;