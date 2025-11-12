import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { SEARCH_EVENTS } from '../mock/mockData';

class EventService {
  // Get all events (public - only PUBLISHED)
  async getEvents(params = {}) {
    try {
      // Only show PUBLISHED events to public users
      const publicParams = { ...params, status: "PUBLISHED" };
      return await apiClient.get(API_ENDPOINTS.EVENTS, { params: publicParams });
    } catch (error) {
      console.error('Error fetching events:', error);
      // Fallback to mock data
      return { data: SEARCH_EVENTS };
    }
  }

  // Search events with filters
  // API: GET /api/events/search?title=...&category=...&location=...&startDate=...&endDate=...&page=0&size=20
  async searchEvents(filters = {}) {
    try {
      const params = {};
      
      // Add search query (title)
      if (filters.query) {
        params.title = filters.query;
      }
      
      // Add category filter (không thêm nếu là "tat-ca")
      if (filters.category && filters.category !== 'tat-ca') {
        params.category = filters.category;
      }
      
      // Add location filter (không thêm nếu là "all")
      if (filters.location && filters.location !== 'all') {
        params.location = filters.location;
      }
      
      // Add date range filter
      if (filters.startDate) {
        params.startDate = filters.startDate; // Format: YYYY-MM-DD
      }
      if (filters.endDate) {
        params.endDate = filters.endDate; // Format: YYYY-MM-DD
      }
      
      // Add free only filter
      if (filters.freeOnly) {
        params.isFree = true;
      }
      
      // Add pagination
      params.page = filters.page || 0;
      params.size = filters.size || 20;
      
      // Only show PUBLISHED events to public users
      params.status = "PUBLISHED";

      // Thử dùng endpoint /events/search trước, nếu không có thì fallback về /events
      const response = await apiClient.get(API_ENDPOINTS.EVENTS_SEARCH, { params });
      
      // Check response format
      if (!response || response.status !== "100") {
        throw new Error(response?.description || "Không thể tìm kiếm sự kiện!");
      }

      return {
        events: response.data?.content || response.data || [],
        totalElements: response.data?.totalElements || 0,
        totalPages: response.data?.totalPages || 0,
        currentPage: response.data?.number || 0,
        pageSize: response.data?.size || params.size,
      };
    } catch (error) {
      console.error('Error searching events:', error);
      
      // Nếu endpoint /events/search không tồn tại (404), thử dùng /events
      if (error.response && error.response.status === 404) {
        try {
          const params = {};
          if (filters.query) params.title = filters.query;
          if (filters.category && filters.category !== 'tat-ca') params.category = filters.category;
          if (filters.location && filters.location !== 'all') params.location = filters.location;
          params.page = filters.page || 0;
          params.size = filters.size || 20;
          // Only show PUBLISHED events to public users
          params.status = "PUBLISHED";
          
          const response = await apiClient.get(API_ENDPOINTS.EVENTS, { params });
          
          if (!response || response.status !== "100") {
            throw new Error(response?.description || "Không thể tìm kiếm sự kiện!");
          }

          return {
            events: response.data?.content || response.data || [],
            totalElements: response.data?.totalElements || 0,
            totalPages: response.data?.totalPages || 0,
            currentPage: response.data?.number || 0,
            pageSize: response.data?.size || params.size,
          };
        } catch (fallbackError) {
          console.error('Error in fallback search:', fallbackError);
          // Fallback to mock data
          return {
            events: SEARCH_EVENTS,
            totalElements: SEARCH_EVENTS.length,
            totalPages: 1,
            currentPage: 0,
            pageSize: 20,
          };
        }
      }
      
      // Fallback to mock data for other errors
      return {
        events: SEARCH_EVENTS,
        totalElements: SEARCH_EVENTS.length,
        totalPages: 1,
        currentPage: 0,
        pageSize: 20,
      };
    }
  }

  // Get event detail
  async getEventDetail(id) {
    try {
      return await apiClient.get(API_ENDPOINTS.EVENT_DETAIL.replace(':id', id));
    } catch (error) {
      console.error('Error fetching event detail:', error);
      // Fallback to mock data
      const event = SEARCH_EVENTS.find(e => e.id === parseInt(id));
      return { data: event };
    }
  }

  // Get featured events
  async getFeaturedEvents() {
    try {
      return await apiClient.get(API_ENDPOINTS.FEATURED_EVENTS);
    } catch (error) {
      console.error('Error fetching featured events:', error);
      return { data: SEARCH_EVENTS.slice(0, 6) };
    }
  }

  // Get special events
  async getSpecialEvents() {
    return { data: SEARCH_EVENTS.slice(6, 10) };
  }

  // Get trending events
  async getTrendingEvents() {
    return { data: SEARCH_EVENTS.slice(0, 8) };
  }
}

export const eventService = new EventService();
