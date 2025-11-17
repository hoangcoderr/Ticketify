import React from 'react';
import EventCard from './EventCards';
import '../../../styles/events/Eventcards/Eventgrids.css';

function EventGrid({ events = [], onEventClick, loading = false }) {
  if (loading) {
    return (
      <div className="event-grid-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Đang tải sự kiện...</p>
        </div>
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="no-events">
        <div className="no-events-icon">��</div>
        <h3>Chưa có sự kiện nào</h3>
        <p>Hãy quay lại sau để xem các sự kiện mới nhất</p>
      </div>
    );
  }

  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          onClick={onEventClick}
        />
      ))}
    </div>
  );
}

export default EventGrid;