import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { MOCK_EVENTS } from '../data/events';

class EventService {
  // Get all events
  async getEvents(params = {}) {
    try {
      return await apiClient.get(API_ENDPOINTS.EVENTS, { params });
    } catch (error) {
      console.error('Error fetching events:', error);
      // Fallback to mock data
      return { data: MOCK_EVENTS.featured };
    }
  }

  // Get event detail
  async getEventDetail(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.EVENT_DETAIL.replace(':id', id));
    } catch (error) {
      console.error('Error fetching event detail:', error);
      // Fallback to mock data
      const event = MOCK_EVENTS.featured.find(e => e.id === parseInt(id));
      return { data: event };
    }
  }

  // Get featured events
  async getFeaturedEvents() {
    try {
      return await apiClient.get(API_ENDPOINTS.FEATURED_EVENTS);
    } catch (error) {
      console.error('Error fetching featured events:', error);
      return { data: MOCK_EVENTS.featured };
    }
  }

  // Get special events
  async getSpecialEvents() {
    return { data: MOCK_EVENTS.special };
  }

  // Get trending events
  async getTrendingEvents() {
    return { data: MOCK_EVENTS.trending };
  }
}

export const eventService = new EventService();
