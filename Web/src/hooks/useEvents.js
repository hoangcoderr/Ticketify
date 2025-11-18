import { useState, useEffect } from 'react';
import { eventService } from '../services/eventService';

export const useEvents = (type = 'featured') => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let response;
      switch (type) {
        case 'featured':
          response = await eventService.getFeaturedEvents();
          break;
        case 'special':
          response = await eventService.getSpecialEvents();
          break;
        case 'trending':
          response = await eventService.getTrendingEvents();
          break;
        default:
          response = await eventService.getEvents();
      }

      if (type === 'featured' || type === 'special' || type === 'trending') {
        setEvents(Array.isArray(response) ? response : []);
      } else {
        const parsed =
          response?.data?.events ||
          response?.data?.content ||
          response?.data ||
          [];
        setEvents(Array.isArray(parsed) ? parsed : []);
      }
    } catch (err) {
      setError(err.message);
      console.error(`Error fetching ${type} events:`, err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [type]);

  return { events, loading, error, refetch: fetchEvents };
};

export const useEventDetail = (id) => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchEventDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await eventService.getEventDetail(id);
        setEvent(response.data);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching event detail:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetail();
  }, [id]);

  return { event, loading, error };
};
