import React, { useState, useRef, useEffect } from 'react';
import '../../../styles/events/InterestingDestinations/InterestingDestinations.css';

function InterestingDestinations({ destinations = [], loading = false, onDestinationClick, onRerouteClick }) {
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

  // Kiểm tra khi component mount và khi destinations thay đổi
  useEffect(() => {
    checkScrollability();
  }, [destinations]);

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
    <div className="interesting-destinations-section">
      <div className="interesting-destinations-header">
        <h2 className="interesting-destinations-title">Điểm đến thú vị</h2>
        <div className="interesting-destinations-reroute" onClick={onRerouteClick}>
          <span className="reroute-text">Xem thêm</span>
          <div className="reroute-arrow">›</div>
        </div>
      </div>
      <div className="interesting-destinations-container">
        <div className="interesting-destinations-grid" ref={scrollContainerRef}>
          {loading ? (
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Đang tải điểm đến...</p>
            </div>
          ) : (
            destinations.map((destination) => (
              <div key={destination.id} className="interesting-destinations-card" onClick={() => onDestinationClick && onDestinationClick(destination)}>
                <div className="interesting-destinations-image">
                  <img
                    src={destination.image}
                    alt={destination.name || 'Interesting Destination'}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/614x345/666/fff?text=No+Image';
                    }}
                  />
                  <div className="destination-overlay">
                    <h3 className="destination-name">{destination.name}</h3>
                  </div>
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

export default InterestingDestinations;
