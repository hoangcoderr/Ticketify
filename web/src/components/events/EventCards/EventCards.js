import React from 'react';
import { EVENT_IMAGES, EVENT_TYPE_CONFIG } from '../../../utils/constants';
import '../../../styles/events/Eventcards/Eventcards.css';

function EventCard({ event, onClick }) {
  if (!event) return null;

  const { 
    image
  } = event;

  return (
    <div className="event-card" onClick={() => onClick && onClick(event)}>
      <div 
        className="event-poster"
        style={{ backgroundImage: `url(${image})` }}
      >
        <div className="event-content">
          <button className="event-details-btn">Xem chi tiết</button>
        </div>
      </div>
    </div>
  );
}

export default EventCard;