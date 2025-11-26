import { apiClient } from './api';
import { API_ENDPOINTS } from '../utils/constants';
import { SEARCH_EVENTS, LOCATION_ID_TO_PROVINCE } from '../mock/mockData';

const extractEventsFromResponse = (response) => {
  if (!response) return [];
  if (Array.isArray(response.events)) return response.events;
  if (Array.isArray(response.data?.events)) return response.data.events;
  if (Array.isArray(response.data?.content)) return response.data.content;
  if (Array.isArray(response.data)) return response.data;
  if (Array.isArray(response)) return response;
  return [];
};

// Category name to slug ID mapping
const CATEGORY_NAME_TO_SLUG = {
  'Âm nhạc': 'am-nhac',
  'Sân khấu': 'san-khau',
  'Thể thao': 'the-thao',
  'Khác': 'khac',
};

// Cache for category mapping (slug ID -> database ID)
let categoryIdCache = null;

/**
 * Map slug category ID (e.g., "am-nhac") to database category ID (e.g., "CATE001")
 * Fetches categories from API and matches by name
 */
async function mapCategorySlugToId(slugId) {
  console.log('[mapCategorySlugToId] Input slugId:', slugId);
  
  // If it's already a database ID format (starts with "CATE"), return as is
  if (slugId && slugId.startsWith('CATE')) {
    console.log('[mapCategorySlugToId] Already a CATE ID, returning:', slugId);
    return slugId;
  }

  // If cache is not available, fetch categories
  if (!categoryIdCache) {
    console.log('[mapCategorySlugToId] Cache not available, fetching categories...');
    try {
      const response = await apiClient.get(API_ENDPOINTS.CATEGORIES.GET_ALL);
      console.log('[mapCategorySlugToId] Categories response:', response);
      let categories = [];
      
      // Handle different response formats
      if (response && response.status === "100") {
        if (response.data?.categories && Array.isArray(response.data.categories)) {
          categories = response.data.categories;
        } else if (Array.isArray(response.data)) {
          categories = response.data;
        }
      }
      
      console.log('[mapCategorySlugToId] Extracted categories:', categories);
      
      categoryIdCache = {};
      
      // Build mapping: slug ID -> database ID
      categories.forEach(cat => {
        const slugId = CATEGORY_NAME_TO_SLUG[cat.name];
        if (slugId) {
          categoryIdCache[slugId] = cat.id;
        }
        // Also map by direct ID match (in case database uses slug IDs)
        categoryIdCache[cat.id] = cat.id;
      });
      
      console.log('[mapCategorySlugToId] Built cache:', categoryIdCache);
    } catch (error) {
      console.error('[mapCategorySlugToId] Error fetching categories:', error);
      // If fetch fails, return the slug ID as-is (maybe database uses slug IDs)
      return slugId;
    }
  } else {
    console.log('[mapCategorySlugToId] Using cached mapping:', categoryIdCache);
  }

  // Return mapped ID or original slug ID if not found
  const result = categoryIdCache[slugId] || slugId;
  console.log('[mapCategorySlugToId] Final result:', result);
  return result;
}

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
  // API: GET /api/events/search?q=...&categoryId=...&province=...&district=...&startDate=...&endDate=...&page=1&limit=20
  async searchEvents(filters = {}) {
    try {
      console.log('[eventService.searchEvents] Input filters:', filters);
      const params = {};
      
      // Add search query (backend expects 'q', not 'title')
      if (filters.query) {
        params.q = filters.query;
      }
      
      // Add category filter (backend expects 'categoryId', not 'category')
      // Không thêm nếu là "tat-ca"
      if (filters.category && filters.category !== 'tat-ca') {
        console.log('[eventService.searchEvents] Mapping category:', filters.category);
        // Map slug ID to database ID if needed
        const mappedId = await mapCategorySlugToId(filters.category);
        console.log('[eventService.searchEvents] Mapped categoryId:', mappedId);
        if (mappedId) {
          params.categoryId = mappedId;
        } else {
          console.warn('[eventService.searchEvents] mappedId is null/undefined, using original category:', filters.category);
          params.categoryId = filters.category;
        }
      }
      
      // Add location filter (backend expects 'province' and 'district' separately)
      if (filters.location && filters.location !== 'all') {
        // Map location ID to province name in database
        const provinceName = LOCATION_ID_TO_PROVINCE[filters.location];
        
        if (provinceName) {
          console.log('[eventService.searchEvents] Mapping location:', filters.location, '->', provinceName);
          params.province = provinceName;
        } else if (filters.location.includes(',')) {
          // If location format is "province,district", split it
          const locationParts = filters.location.split(',');
          params.province = locationParts[0].trim();
          params.district = locationParts[1].trim();
        } else {
          // Fallback: use as-is (might be province name already)
          params.province = filters.location;
        }
      }
      
      // Add date range filter
      if (filters.startDate) {
        params.startDate = filters.startDate; // Format: YYYY-MM-DD
      }
      if (filters.endDate) {
        params.endDate = filters.endDate; // Format: YYYY-MM-DD
      }
      
      // Add free only filter (backend doesn't have this, skip for now)
      // if (filters.freeOnly) {
      //   params.isFree = true;
      // }
      
      // Add pagination (backend expects 1-based page and 'limit' instead of 'size')
      params.page = (filters.page || 0) + 1; // Convert 0-based to 1-based
      params.limit = filters.size || 20;
      
      // Only show PUBLISHED events to public users
      params.status = "PUBLISHED";

      console.log('[eventService.searchEvents] Final params:', params);

      // Thử dùng endpoint /events/search trước, nếu không có thì fallback về /events
      const response = await apiClient.get(API_ENDPOINTS.EVENTS_SEARCH, { params });
      
      // Check response format
      if (!response || response.status !== "100") {
        throw new Error(response?.description || "Không thể tìm kiếm sự kiện!");
      }

      // Backend returns EventsListResponse with events and pagination
      // PaginationResponse has: currentPage (1-based), totalPages, totalItems
      const pagination = response.data?.pagination || {};
      return {
        events: response.data?.events || response.data?.content || response.data || [],
        totalElements: pagination.totalItems || response.data?.totalElements || 0,
        totalPages: pagination.totalPages || response.data?.totalPages || 0,
        currentPage: (pagination.currentPage || response.data?.number || 1) - 1, // Convert back to 0-based
        pageSize: params.limit || 20,
      };
    } catch (error) {
      console.error('Error searching events:', error);
      
      // Nếu endpoint /events/search không tồn tại (404), thử dùng /events
      if (error.response && error.response.status === 404) {
        try {
          const params = {};
          if (filters.query) params.q = filters.query;
          if (filters.category && filters.category !== 'tat-ca') {
            params.categoryId = await mapCategorySlugToId(filters.category);
          }
          if (filters.location && filters.location !== 'all') {
            const locationParts = filters.location.split(',');
            if (locationParts.length === 2) {
              params.province = locationParts[0].trim();
              params.district = locationParts[1].trim();
            } else {
              params.province = filters.location;
            }
          }
          params.page = (filters.page || 0) + 1;
          params.limit = filters.size || 20;
          // Only show PUBLISHED events to public users
          params.status = "PUBLISHED";
          
          const response = await apiClient.get(API_ENDPOINTS.EVENTS, { params });
          
          if (!response || response.status !== "100") {
            throw new Error(response?.description || "Không thể tìm kiếm sự kiện!");
          }

          const pagination = response.data?.pagination || {};
          return {
            events: response.data?.events || response.data?.content || response.data || [],
            totalElements: pagination.totalItems || response.data?.totalElements || 0,
            totalPages: pagination.totalPages || response.data?.totalPages || 0,
            currentPage: (pagination.currentPage || response.data?.number || 1) - 1,
            pageSize: params.limit || 20,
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
      const response = await apiClient.get(API_ENDPOINTS.EVENT_DETAIL(id));
      
      // Check response format
      if (!response || response.status !== "100") {
        throw new Error(response?.description || "Không thể lấy thông tin sự kiện!");
      }
      
      return response;
    } catch (error) {
      console.error('Error fetching event detail:', error);
      throw error; // Re-throw để component có thể xử lý
    }
  }

  // Get featured events
  async getFeaturedEvents(limit = 6) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.FEATURED_EVENTS, {
        params: { limit },
      });

      if (response?.status === "100") {
        const events = extractEventsFromResponse(response) || [];
        return events.length ? events.slice(0, limit) : SEARCH_EVENTS.slice(0, limit);
      }

      throw new Error(response?.description || "Không thể tải danh sách Featured!");
    } catch (error) {
      console.error('Error fetching featured events:', error);
      return SEARCH_EVENTS.slice(0, limit);
    }
  }

  // Get special events (reuse featured list for now)
  async getSpecialEvents(limit = 6) {
    return this.getFeaturedEvents(limit);
  }

  // Get trending events
  async getTrendingEvents(limit = 8) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.EVENTS_TRENDING, {
        params: { limit },
      });

      console.log('[getTrendingEvents] Response:', response);

      if (response?.status === "100") {
        const events = extractEventsFromResponse(response) || [];
        console.log('[getTrendingEvents] Extracted events:', events);
        // Trả về dữ liệu từ backend, ngay cả khi là array rỗng
        return events.slice(0, limit);
      }

      throw new Error(response?.description || "Không thể tải danh sách Trending!");
    } catch (error) {
      console.error('Error fetching trending events:', error);
      // Chỉ fallback khi có lỗi thực sự, không phải khi backend trả về empty array
      return [];
    }
  }

  // Get weekend events
  async getWeekendEvents(limit = 10) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.EVENTS_WEEKEND, {
        params: { limit },
      });

      if (response?.status === "100") {
        const events = extractEventsFromResponse(response) || [];
        return events.length ? events : SEARCH_EVENTS.slice(0, limit);
      }

      throw new Error(response?.description || "Không thể tải danh sách sự kiện cuối tuần!");
    } catch (error) {
      console.error('Error fetching weekend events:', error);
      return SEARCH_EVENTS.slice(0, limit);
    }
  }

  // Get latest events
  async getLatestEvents(limit = 5) {
    try {
      const response = await apiClient.get(API_ENDPOINTS.EVENTS_LATEST, {
        params: { limit },
      });

      if (response?.status === "100") {
        const events = extractEventsFromResponse(response) || [];
        return events.length ? events : SEARCH_EVENTS.slice(0, limit);
      }

      throw new Error(response?.description || "Không thể tải danh sách sự kiện mới nhất!");
    } catch (error) {
      console.error('Error fetching latest events:', error);
      return SEARCH_EVENTS.slice(0, limit);
    }
  }

  // Get random events (excluding specific event)
  async getRandomEvents(excludeId = null, limit = 6) {
    try {
      const params = { limit };
      if (excludeId) {
        params.excludeId = excludeId;
      }

      const response = await apiClient.get(API_ENDPOINTS.EVENTS_RANDOM, { params });

      if (response?.status === "100") {
        const events = extractEventsFromResponse(response) || [];
        return events.length ? events : SEARCH_EVENTS.slice(0, limit);
      }

      throw new Error(response?.description || "Không thể tải danh sách sự kiện!");
    } catch (error) {
      console.error('Error fetching random events:', error);
      return SEARCH_EVENTS.slice(0, limit);
    }
  }
}

export const eventService = new EventService();
