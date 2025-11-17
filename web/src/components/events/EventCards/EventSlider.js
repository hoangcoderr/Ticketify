import React, { useState, useEffect } from 'react';
import EventCard from './EventCards';
import '../../../styles/events/Eventcards/EventSlider.css';

function EventSlider({ events = [], onEventClick, loading = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false); // Tắt auto-play

  // Auto play slider - đã tắt
  useEffect(() => {
    if (!isAutoPlay || events.length <= 2) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex >= events.length - 2 ? 0 : prevIndex + 2
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlay, events.length]);

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex <= 0 ? Math.max(0, events.length - 2) : prevIndex - 2
    );
  };

  const goToNext = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex >= events.length - 2 ? 0 : prevIndex + 2
    );
  };

  if (loading) {
    return (
      <div className="event-slider">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <div>Đang tải sự kiện...</div>
        </div>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="event-slider">
        <div className="loading-spinner">
          <div>Không có sự kiện nào</div>
        </div>
      </div>
    );
  }

  const totalSlides = Math.ceil(events.length / 2);
  const currentSlide = Math.floor(currentIndex / 2);

  return (
    <div className="event-slider">
      <div className="slider-container">
        <div className="slider-track">
          <div 
            className="slider-slides"
            style={{ transform: `translateX(-${currentIndex * 50}%)` }}
          >
            {events.map((event, index) => (
              <div key={event.id || index} className="slider-slide">
                <EventCard 
                  event={event} 
                  onClick={onEventClick}
                />
              </div>
            ))}
          </div>
        </div>
        
        {/* Nút lướt 2 bên */}
        <button 
          className="nav-btn-left"
          onClick={goToPrevious}
        >
          ‹
        </button>
        
        <button 
          className="nav-btn-right"
          onClick={goToNext}
        >
          ›
        </button>
        
        <div className="pagination-dots">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              className={`dot ${index === currentSlide ? 'active' : ''}`}
              onClick={() => goToSlide(index * 2)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default EventSlider;