import { apiClient } from "./api";
import { API_ENDPOINTS, APP_CONFIG } from "../utils/constants";
import { getToken } from "./authService";

/**
 * Admin Service - Quản lý Events và Users cho Admin
 */

// ==================== EVENT MANAGEMENT ====================

/**
 * Lấy tất cả events (Admin)
 * API: GET /api/events?page=0&size=20
 */
export const getAllEvents = async (page = 0, size = 20) => {
  try {
    // Backend uses 1-based page, so convert from 0-based
    const backendPage = page + 1;
    const response = await apiClient.get(API_ENDPOINTS.EVENTS, {
      params: { page: backendPage, limit: size },
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách sự kiện!");
    }

    console.log("getAllEvents response:", response);

    // Handle response structure: { status: "100", data: { events: [...], pagination: {...} } }
    let eventsArray = [];
    let pagination = null;

    if (response.data) {
      // Check if data has events array directly
      if (Array.isArray(response.data)) {
        eventsArray = response.data;
      } else if (Array.isArray(response.data.content)) {
        // Spring Page format
        eventsArray = response.data.content;
        pagination = {
          currentPage: response.data.number + 1,
          totalPages: response.data.totalPages,
          totalItems: response.data.totalElements,
        };
      } else if (response.data.events && Array.isArray(response.data.events)) {
        // EventsListResponse format: { events: [...], pagination: {...} }
        eventsArray = response.data.events;
        pagination = response.data.pagination;
      }
    }

    // Extract pagination info
    const totalElements = pagination?.totalItems || response.data?.totalElements || eventsArray.length;
    const totalPages = pagination?.totalPages || response.data?.totalPages || (eventsArray.length > 0 ? 1 : 0);
    const currentPageNum = pagination?.currentPage || response.data?.number + 1 || backendPage;

    console.log("Parsed events:", eventsArray.length, "pagination:", pagination);

    return {
      events: eventsArray,
      totalElements: totalElements,
      totalPages: totalPages,
      currentPage: currentPageNum - 1, // Convert back to 0-based for frontend
      pageSize: size,
    };
  } catch (error) {
    console.error("Error fetching all events:", error);
    throw {
      message: error.message || "Không thể lấy danh sách sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy thông tin chi tiết 1 event theo ID
 * API: GET /api/events/{eventId}
 */
export const getEventById = async (eventId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.EVENT_DETAIL(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin sự kiện!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching event by id:", error);
    throw {
      message:
          error?.message ||
          error?.response?.data?.description ||
          "Không thể lấy thông tin sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Tạo event mới (Admin)
 * API: POST /api/events
 * Body: multipart/form-data with mainImage file and eventData JSON
 */
export const createEvent = async (eventData, mainImageFile) => {
  try {
    const formData = new FormData();

    // Add event data as JSON string
    // Status is always DRAFT - backend will set it automatically
    formData.append("eventData", JSON.stringify({
      title: eventData.title,
      description: eventData.description,
      categoryId: eventData.categoryId,
      venueId: eventData.venueId,
      organizerId: eventData.organizerId,
      confirmationMessage: eventData.confirmationMessage || "",
      featured: !!eventData.featured,
    }));

    // Add main image if provided
    if (mainImageFile) {
      formData.append("mainImage", mainImageFile);
    }

    // Use fetch directly for FormData (don't use apiClient which sets Content-Type)
    const token = getToken();
    const url = `${APP_CONFIG.API_BASE_URL}${API_ENDPOINTS.EVENT_CREATE}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        // Don't set Content-Type, let browser set it with boundary
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    // Parse response
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw {
        response: {
          status: response.status,
          data: data
        },
        message: data?.description || `HTTP error! status: ${response.status}`
      };
    }

    if (!data || data.status !== "100") {
      throw new Error(data?.description || "Không thể tạo sự kiện!");
    }

    return data.data;
  } catch (error) {
    console.error("Error creating event:", error);
    throw {
      message: error.message || "Không thể tạo sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Cập nhật event (Admin)
 * API: PUT /api/events/{eventId}
 */
export const updateEvent = async (eventId, eventData) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.EVENT_UPDATE(eventId), eventData);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể cập nhật sự kiện!");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating event:", error);
    throw {
      message: error.message || "Không thể cập nhật sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Xóa event (Admin)
 * API: DELETE /api/events/{eventId}
 */
export const deleteEvent = async (eventId) => {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.EVENT_DELETE(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa sự kiện!");
    }

    return true;
  } catch (error) {
    console.error("Error deleting event:", error);
    throw {
      message: error.message || "Không thể xóa sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Submit event for review (Creator)
 * API: PUT /api/events/{eventId}/submit-for-review
 */
export const submitEventForReview = async (eventId) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.EVENT_SUBMIT_FOR_REVIEW(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể gửi sự kiện để duyệt!");
    }

    return response.data;
  } catch (error) {
    console.error("Error submitting event for review:", error);
    throw {
      message: error.message || "Không thể gửi sự kiện để duyệt. Vui lòng thử lại!",
    };
  }
};

/**
 * Approve event (Admin)
 * API: PUT /api/events/{eventId}/approve
 */
export const approveEvent = async (eventId) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.EVENT_APPROVE(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể duyệt sự kiện!");
    }

    return response.data;
  } catch (error) {
    console.error("Error approving event:", error);
    throw {
      message: error.message || "Không thể duyệt sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Reject event (Admin)
 * API: PUT /api/events/{eventId}/reject
 */
export const rejectEvent = async (eventId, rejectionReason) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.EVENT_REJECT(eventId), {
      rejectionReason: rejectionReason || "Event rejected by admin",
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể từ chối sự kiện!");
    }

    return response.data;
  } catch (error) {
    console.error("Error rejecting event:", error);
    throw {
      message: error.message || "Không thể từ chối sự kiện. Vui lòng thử lại!",
    };
  }
};

/**
 * Thêm ảnh cho event (Admin)
 * API: POST /api/events/{eventId}/images
 */
export const addEventImages = async (eventId, imageFiles) => {
  try {
    const formData = new FormData();

    // Add multiple image files
    if (Array.isArray(imageFiles)) {
      imageFiles.forEach((file) => {
        // BE expects 'imageFiles'; keep both keys for compatibility
        formData.append("imageFiles", file);
        formData.append("imageFile", file);
      });
    } else {
      formData.append("imageFiles", imageFiles);
      formData.append("imageFile", imageFiles);
    }

    const response = await apiClient.request(API_ENDPOINTS.EVENT_ADD_IMAGES(eventId), {
      method: "POST",
      body: formData,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể thêm ảnh!");
    }

    return response.data;
  } catch (error) {
    console.error("Error adding event images:", error);
    throw {
      message: error.message || "Không thể thêm ảnh. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy danh sách ảnh của event
 * API: GET /api/events/{eventId}/images
 */
export const getEventImages = async (eventId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.EVENT_ADD_IMAGES(eventId));
    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách ảnh!");
    }
    // Response may wrap as { data: { images: [...] } }
    const images = response?.data?.images || response?.data || [];
    return Array.isArray(images) ? images : [];
  } catch (error) {
    console.error("Error fetching event images:", error);
    throw { message: error.message || "Không thể tải ảnh sự kiện!" };
  }
};

/**
 * Xóa ảnh sự kiện theo imageId
 * API: DELETE /api/events/images/{imageId}
 */
export const deleteEventImage = async (imageId) => {
  try {
    const response = await apiClient.delete(`/events/images/${imageId}`);
    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa ảnh!");
    }
    return true;
  } catch (error) {
    console.error("Error deleting event image:", error);
    throw { message: error.message || "Không thể xóa ảnh!" };
  }
};

// ==================== CATEGORY MANAGEMENT ====================

/**
 * Lấy danh sách categories
 * API: GET /api/events/categories
 */
export const getCategories = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.CATEGORIES.GET_ALL);

    console.log("[getCategories] Response:", response);

    // Handle different response formats
    if (response) {
      // If response has status field
      if (response.status && response.status !== "100") {
        throw new Error(response?.description || "Không thể lấy danh sách category!");
      }

      // If response has data.categories (nested structure)
      if (response.data && response.data.categories) {
        return Array.isArray(response.data.categories) ? response.data.categories : [];
      }

      // If response has data field (direct array or object)
      if (response.data) {
        return Array.isArray(response.data) ? response.data : [];
      }

      // If response is directly an array
      if (Array.isArray(response)) {
        return response;
      }

      // If response is an object with content
      if (response.content && Array.isArray(response.content)) {
        return response.content;
      }
    }

    return [];
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw {
      message: error.message || "Không thể lấy danh sách category!",
    };
  }
};

/**
 * Tạo category mới (Admin)
 * API: POST /api/events/categories
 */
export const createCategory = async (categoryData) => {
  try {
    console.log("[createCategory] Request data:", categoryData);

    const response = await apiClient.post(API_ENDPOINTS.CATEGORIES.CREATE, {
      name: categoryData.name,
      isActive: categoryData.isActive !== false, // Default true
    });

    console.log("[createCategory] Response:", response);

    // Handle different response formats
    if (response) {
      // If response has status field
      if (response.status && response.status !== "100") {
        throw new Error(response?.description || "Không thể tạo category!");
      }

      // Return the created category data
      if (response.data) {
        return response.data;
      }

      // If response is the category object directly
      if (response.categoryId || response.id || response.name) {
        return response;
      }
    }

    // If we get here, assume success but return the category data we sent
    return {
      name: categoryData.name,
      isActive: categoryData.isActive,
    };
  } catch (error) {
    console.error("Error creating category:", error);
    throw {
      message: error.message || error.response?.data?.description || "Không thể tạo category. Vui lòng thử lại!",
    };
  }
};

/**
 * Cập nhật category (Admin)
 * API: PUT /api/events/categories/{categoryId}
 */
export const updateCategory = async (categoryId, categoryData) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.CATEGORIES.UPDATE(categoryId), {
      name: categoryData.name,
      isActive: categoryData.isActive !== false,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể cập nhật category!");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating category:", error);
    throw {
      message: error.message || "Không thể cập nhật category. Vui lòng thử lại!",
    };
  }
};

/**
 * Xóa category (Admin)
 * API: DELETE /api/events/categories/{categoryId}
 */
export const deleteCategory = async (categoryId) => {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.CATEGORIES.DELETE(categoryId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa category!");
    }

    return true;
  } catch (error) {
    console.error("Error deleting category:", error);
    throw {
      message: error.message || "Không thể xóa category. Vui lòng thử lại!",
    };
  }
};

// ==================== VENUE MANAGEMENT ====================

/**
 * Lấy danh sách venues
 * API: GET /api/events/venues
 */
export const getVenues = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.VENUES.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách venue!");
    }

    // Normalize various possible response shapes
    if (response.data) {
      if (Array.isArray(response.data)) return response.data;
      if (Array.isArray(response.data.venues)) return response.data.venues;
      if (response.data.content && Array.isArray(response.data.content)) {
        return response.data.content;
      }
    }
    return [];
  } catch (error) {
    console.error("Error fetching venues:", error);
    throw {
      message: error.message || "Không thể lấy danh sách venue!",
    };
  }
};

/**
 * Tạo venue mới (Admin)
 * API: POST /api/events/venues
 */
export const createVenue = async (venueData) => {
  try {
    // EventService expects VenueRequest with these required fields:
    // name, venueName, province, district, ward, streetAddress
    const response = await apiClient.post(API_ENDPOINTS.VENUES.CREATE, {
      name: venueData.name,
      description: venueData.description || "",
      venueName: venueData.venueName || venueData.name,
      province: venueData.province,
      district: venueData.district,
      ward: venueData.ward,
      streetAddress: venueData.streetAddress,
      latitude: venueData.latitude,
      longitude: venueData.longitude,
      isActive: venueData.isActive !== false,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo venue!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating venue:", error);
    throw {
      message:
          error?.response?.data?.description ||
          error?.message ||
          "Không thể tạo venue. Vui lòng thử lại!",
    };
  }
};

/**
 * Cập nhật venue (Admin)
 * API: PUT /api/events/venues/{venueId}
 */
export const updateVenue = async (venueId, venueData) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.VENUES.UPDATE(venueId), venueData);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể cập nhật venue!");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating venue:", error);
    throw {
      message: error.message || "Không thể cập nhật venue. Vui lòng thử lại!",
    };
  }
};

/**
 * Xóa venue (Admin)
 * API: DELETE /api/events/venues/{venueId}
 */
export const deleteVenue = async (venueId) => {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.VENUES.DELETE(venueId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa venue!");
    }

    return true;
  } catch (error) {
    console.error("Error deleting venue:", error);
    throw {
      message: error.message || "Không thể xóa venue. Vui lòng thử lại!",
    };
  }
};

// ==================== ORGANIZER MANAGEMENT ====================

/**
 * Tạo organizer mới
 * API: POST /api/events/organizers
 */
export const createOrganizer = async (organizerData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.ORGANIZERS.CREATE, organizerData);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo organizer!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating organizer:", error);
    throw {
      message: error.message || "Không thể tạo organizer. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy danh sách organizers theo userId
 * API: GET /api/events/organizers/user/{userId}
 */
export const getOrganizersByUserId = async (userId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.ORGANIZERS.GET_BY_USER(userId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách organizer!");
    }

    // Handle different response formats
    if (response.data) {
      if (Array.isArray(response.data)) {
        return response.data;
      }
      if (response.data.organizers && Array.isArray(response.data.organizers)) {
        return response.data.organizers;
      }
    }

    return [];
  } catch (error) {
    console.error("Error fetching organizers by userId:", error);
    throw {
      message: error.message || "Không thể lấy danh sách organizer!",
    };
  }
};

// ==================== SESSION MANAGEMENT ====================

/**
 * Tạo session cho event (Admin)
 * API: POST /api/events/{eventId}/sessions
 */
export const createSession = async (eventId, sessionData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.SESSIONS.CREATE(eventId), {
      sessionName: sessionData.sessionName,
      startDatetime: sessionData.startDatetime,
      endDatetime: sessionData.endDatetime,
      saleStartDatetime: sessionData.saleStartDatetime,
      saleEndDatetime: sessionData.saleEndDatetime,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo session!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating session:", error);

    // Extract detailed error message from response
    let errorMessage = "Không thể tạo session. Vui lòng thử lại!";

    if (error?.response?.data) {
      const errorData = error.response.data;
      // Check for validation error details
      if (errorData.details && typeof errorData.details === 'object') {
        const detailMessages = Object.values(errorData.details).join(', ');
        errorMessage = detailMessages || errorData.message || errorMessage;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      } else if (errorData.description) {
        errorMessage = errorData.description;
      }
    } else if (error?.message) {
      errorMessage = error.message;
    }

    throw {
      message: errorMessage,
      response: error?.response,
    };
  }
};

/**
 * Lấy danh sách sessions của event
 * API: GET /api/events/{eventId}/sessions
 */
export const getSessionsByEvent = async (eventId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.SESSIONS.GET_BY_EVENT(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách session!");
    }

    // Normalize to a flat array regardless of backend shape
    if (!response.data) return [];
    if (Array.isArray(response.data)) return response.data;
    if (Array.isArray(response.data.sessions)) return response.data.sessions;
    if (Array.isArray(response.data.content)) return response.data.content;
    if (Array.isArray(response.content)) return response.content;
    return [];
  } catch (error) {
    console.error("Error fetching sessions:", error);
    throw {
      message: error.message || "Không thể lấy danh sách session!",
    };
  }
};

/**
 * Lấy thông tin session
 * API: GET /api/events/sessions/{sessionId}
 */
export const getSession = async (sessionId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.SESSIONS.GET(sessionId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin session!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching session:", error);
    throw {
      message: error.message || "Không thể lấy thông tin session!",
    };
  }
};

/**
 * Cập nhật session (Admin)
 * API: PUT /api/events/sessions/{sessionId}
 */
export const updateSession = async (sessionId, sessionData) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.SESSIONS.UPDATE(sessionId), {
      sessionName: sessionData.sessionName,
      startDatetime: sessionData.startDatetime,
      endDatetime: sessionData.endDatetime,
      saleStartDatetime: sessionData.saleStartDatetime,
      saleEndDatetime: sessionData.saleEndDatetime,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể cập nhật session!");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating session:", error);
    throw {
      message: error.message || "Không thể cập nhật session. Vui lòng thử lại!",
    };
  }
};

/**
 * Xóa session (Admin)
 * API: DELETE /api/events/sessions/{sessionId}
 */
export const deleteSession = async (sessionId) => {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.SESSIONS.DELETE(sessionId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa session!");
    }

    return true;
  } catch (error) {
    console.error("Error deleting session:", error);
    throw {
      message: error.message || "Không thể xóa session. Vui lòng thử lại!",
    };
  }
};

// Helper function to normalize role
const normalizeRole = (role) => {
  if (!role) return "user";
  const roleStr = String(role).replace("ROLE_", "").toLowerCase();
  return roleStr;
};

// ==================== TICKET TYPE MANAGEMENT ====================

/**
 * Lấy tất cả ticket types
 * API: GET /api/ticket-types
 */
export const getAllTicketTypes = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKET_TYPES.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách loại vé!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching ticket types:", error);
    throw {
      message: error.message || "Không thể lấy danh sách loại vé!",
    };
  }
};

/**
 * Lấy ticket type theo ID
 * API: GET /api/ticket-types/{ticketTypeId}
 */
export const getTicketType = async (ticketTypeId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKET_TYPES.GET(ticketTypeId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin loại vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching ticket type:", error);
    throw {
      message: error.message || "Không thể lấy thông tin loại vé!",
    };
  }
};

/**
 * Lấy ticket types theo event hoặc session
 * API: GET /api/ticket-types/event/{eventId} HOẶC /api/ticket-types/session/{sessionId}
 */
export const getTicketTypesByEvent = async (eventId, sessionId = null) => {
  try {
    let response;
    if (sessionId) {
      // If sessionId is provided, fetch tickets for that specific session
      response = await apiClient.get(API_ENDPOINTS.TICKET_TYPES.GET_BY_SESSION(sessionId));
    } else {
      // Otherwise, fetch all ticket types for the event
      response = await apiClient.get(API_ENDPOINTS.TICKET_TYPES.GET_BY_EVENT(eventId));
    }

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách loại vé!");
    }

    return response.data || [];
  } catch (error) {
    const action = sessionId ? "session" : "event";
    console.error(`Error fetching ticket types by ${action}:`, error);
    throw {
      message: `Không thể lấy danh sách loại vé cho ${action} này!`,
    };
  }
};

/**
 * Lấy ticket types theo session
 * API: GET /api/ticket-types/session/{sessionId}
 */
export const getTicketTypesBySession = async (sessionId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKET_TYPES.GET_BY_SESSION(sessionId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách loại vé!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching ticket types by session:", error);
    throw {
      message: error.message || "Không thể lấy danh sách loại vé!",
    };
  }
};

/**
 * Tạo ticket type mới (Admin)
 * API: POST /api/ticket-types
 */
export const createTicketType = async (ticketTypeData) => {
  try {
    const payload = {
      eventId: ticketTypeData.eventId,
      sessionId: ticketTypeData.sessionId,
      ticketName: ticketTypeData.ticketName || ticketTypeData.name,
      ticketDescription: ticketTypeData.ticketDescription || ticketTypeData.description || "",
      price: Number(ticketTypeData.price),
      currency: (ticketTypeData.currency || "VND").toUpperCase().slice(0, 3),
      totalQuantity: Number(ticketTypeData.totalQuantity),
      isActive: ticketTypeData.isActive !== false,
      ...(ticketTypeData.saleStartDatetime && { saleStartDatetime: ticketTypeData.saleStartDatetime }),
      ...(ticketTypeData.saleEndDatetime && { saleEndDatetime: ticketTypeData.saleEndDatetime }),
    };
    // Debug payload to detect null/NaN fields causing 400
    // eslint-disable-next-line no-console
    console.debug("createTicketType payload:", payload);

    const response = await apiClient.post(API_ENDPOINTS.TICKET_TYPES.CREATE, payload);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo loại vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating ticket type:", error?.response?.data || error);
    throw {
      message:
          error?.response?.data?.description ||
          error?.response?.data?.message ||
          error?.message ||
          "Không thể tạo loại vé. Vui lòng thử lại!",
    };
  }
};

/**
 * Cập nhật ticket type (Admin)
 * API: PUT /api/ticket-types/{ticketTypeId}
 */
export const updateTicketType = async (ticketTypeId, ticketTypeData) => {
  try {
    const response = await apiClient.put(API_ENDPOINTS.TICKET_TYPES.UPDATE(ticketTypeId), ticketTypeData);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể cập nhật loại vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error updating ticket type:", error);
    throw {
      message: error.message || "Không thể cập nhật loại vé. Vui lòng thử lại!",
    };
  }
};

/**
 * Điều chỉnh số lượng ticket type (Admin)
 * API: PATCH /api/ticket-types/{ticketTypeId}/quantity
 */
export const adjustTicketTypeQuantity = async (ticketTypeId, quantityChange) => {
  try {
    const response = await apiClient.request(API_ENDPOINTS.TICKET_TYPES.ADJUST_QUANTITY(ticketTypeId), {
      method: "PATCH",
      body: JSON.stringify({ quantity: quantityChange }),
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể điều chỉnh số lượng!");
    }

    return response.data;
  } catch (error) {
    console.error("Error adjusting ticket type quantity:", error);
    throw {
      message: error.message || "Không thể điều chỉnh số lượng. Vui lòng thử lại!",
    };
  }
};

/**
 * Xóa ticket type (Admin)
 * API: DELETE /api/ticket-types/{ticketTypeId}
 */
export const deleteTicketType = async (ticketTypeId) => {
  try {
    const response = await apiClient.delete(API_ENDPOINTS.TICKET_TYPES.DELETE(ticketTypeId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể xóa loại vé!");
    }

    return true;
  } catch (error) {
    console.error("Error deleting ticket type:", error);
    throw {
      message: error.message || "Không thể xóa loại vé. Vui lòng thử lại!",
    };
  }
};

// ==================== RESERVATION MANAGEMENT ====================

/**
 * Lấy tất cả reservations
 * API: GET /api/reservations
 */
export const getAllReservations = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.RESERVATIONS.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách đặt chỗ!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching reservations:", error);
    throw {
      message: error.message || "Không thể lấy danh sách đặt chỗ!",
    };
  }
};

/**
 * Lấy reservation theo groupId
 * API: GET /api/reservations/{groupId}
 */
export const getReservation = async (groupId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.RESERVATIONS.GET(groupId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin đặt chỗ!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching reservation:", error);
    throw {
      message: error.message || "Không thể lấy thông tin đặt chỗ!",
    };
  }
};

/**
 * Lấy reservations theo userId
 * API: GET /api/reservations/users/{userId}/active
 */
export const getReservationsByUser = async (userId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.RESERVATIONS.GET_BY_USER(userId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách đặt chỗ!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching reservations by user:", error);
    throw {
      message: error.message || "Không thể lấy danh sách đặt chỗ!",
    };
  }
};

/**
 * Hủy reservation (Admin)
 * API: POST /api/reservations/{groupId}/cancel
 */
export const cancelReservation = async (groupId) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.RESERVATIONS.CANCEL(groupId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể hủy đặt chỗ!");
    }

    return response.data;
  } catch (error) {
    console.error("Error canceling reservation:", error);
    throw {
      message: error.message || "Không thể hủy đặt chỗ. Vui lòng thử lại!",
    };
  }
};

/**
 * Chuyển đổi reservation thành order (Admin)
 * API: POST /api/reservations/{groupId}/convert
 */
export const convertReservation = async (groupId) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.RESERVATIONS.CONVERT(groupId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể chuyển đổi đặt chỗ!");
    }

    return response.data;
  } catch (error) {
    console.error("Error converting reservation:", error);
    throw {
      message: error.message || "Không thể chuyển đổi đặt chỗ. Vui lòng thử lại!",
    };
  }
};

/**
 * Hết hạn reservations (Admin)
 * API: POST /api/reservations/expire
 */
export const expireReservations = async () => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.RESERVATIONS.EXPIRE);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể hết hạn đặt chỗ!");
    }

    return response.data;
  } catch (error) {
    console.error("Error expiring reservations:", error);
    throw {
      message: error.message || "Không thể hết hạn đặt chỗ. Vui lòng thử lại!",
    };
  }
};

// ==================== TICKET MANAGEMENT ====================

/**
 * Lấy tất cả tickets (Admin)
 * API: GET /api/tickets
 */
export const getAllTickets = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách vé!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching tickets:", error);
    throw {
      message: error.message || "Không thể lấy danh sách vé!",
    };
  }
};

/**
 * Lấy ticket theo ID (Admin)
 * API: GET /api/tickets/{ticketId}
 */
export const getTicketById = async (ticketId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.GET(ticketId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching ticket:", error);
    throw {
      message: error.message || "Không thể lấy thông tin vé!",
    };
  }
};

/**
 * Lấy tickets theo user (Admin)
 * API: GET /api/tickets/users/{userId}
 */
export const getTicketsByUser = async (userId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.GET_BY_USER(userId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách vé!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching tickets by user:", error);
    throw {
      message: error.message || "Không thể lấy danh sách vé!",
    };
  }
};

/**
 * Lấy tickets theo order (Admin)
 * API: GET /api/tickets/orders/{orderId}
 */
export const getTicketsByOrder = async (orderId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.GET_BY_ORDER(orderId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách vé!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching tickets by order:", error);
    throw {
      message: error.message || "Không thể lấy danh sách vé!",
    };
  }
};

/**
 * Hoàn tiền ticket (Admin)
 * API: POST /api/tickets/refund
 */
export const refundTicket = async (ticketId, refundData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.TICKETS_ADMIN.REFUND, {
      ticketId,
      ...refundData,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể hoàn tiền vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error refunding ticket:", error);
    throw {
      message: error.message || "Không thể hoàn tiền vé. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy thông tin ticket với QR code (Admin)
 * API: GET /api/tickets/{ticketId}/info
 */
export const getTicketInfo = async (ticketId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.GET_INFO(ticketId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching ticket info:", error);
    throw {
      message: error.message || "Không thể lấy thông tin vé!",
    };
  }
};

/**
 * Lấy QR code của ticket (Admin)
 * API: GET /api/tickets/{ticketId}/qr-code
 */
export const getTicketQRCode = async (ticketId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKETS_ADMIN.QR_CODE.GET(ticketId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy QR code!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching QR code:", error);
    throw {
      message: error.message || "Không thể lấy QR code!",
    };
  }
};

/**
 * Tạo QR code cho ticket (Admin)
 * API: POST /api/tickets/{ticketId}/qr-code
 */
export const generateTicketQRCode = async (ticketId) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.TICKETS_ADMIN.QR_CODE.GENERATE(ticketId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo QR code!");
    }

    return response.data;
  } catch (error) {
    console.error("Error generating QR code:", error);
    throw {
      message: error.message || "Không thể tạo QR code. Vui lòng thử lại!",
    };
  }
};

// ==================== TICKET SCAN MANAGEMENT ====================

/**
 * Scan ticket (Admin)
 * API: POST /api/ticket-scans/
 */
export const scanTicket = async (ticketId, scanData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.TICKET_SCANS.SCAN, {
      ticketId,
      ...scanData,
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể quét vé!");
    }

    return response.data;
  } catch (error) {
    console.error("Error scanning ticket:", error);
    throw {
      message: error.message || "Không thể quét vé. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy lịch sử scan của ticket (Admin)
 * API: GET /api/ticket-scans/tickets/{ticketId}
 */
export const getTicketScanHistory = async (ticketId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKET_SCANS.GET_TICKET_HISTORY(ticketId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy lịch sử quét!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching ticket scan history:", error);
    throw {
      message: error.message || "Không thể lấy lịch sử quét!",
    };
  }
};

/**
 * Lấy lịch sử scan của event (Admin)
 * API: GET /api/ticket-scans/events/{eventId}
 */
export const getEventScanHistory = async (eventId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.TICKET_SCANS.GET_EVENT_HISTORY(eventId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy lịch sử quét!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching event scan history:", error);
    throw {
      message: error.message || "Không thể lấy lịch sử quét!",
    };
  }
};

// ==================== ORDER MANAGEMENT ====================

/**
 * Lấy tất cả orders (Admin)
 * API: GET /api/orders
 */
export const getAllOrders = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.ORDERS.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách đơn hàng!");
    }

    return response.data || [];
  } catch (error) {
    console.error("Error fetching orders:", error);
    throw {
      message: error.message || "Không thể lấy danh sách đơn hàng!",
    };
  }
};

/**
 * Lấy order theo ID (Admin)
 * API: GET /api/orders/{orderId}
 */
export const getOrderById = async (orderId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.ORDERS.GET(orderId));

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy thông tin đơn hàng!");
    }

    return response.data;
  } catch (error) {
    console.error("Error fetching order:", error);
    throw {
      message: error.message || "Không thể lấy thông tin đơn hàng!",
    };
  }
};

// ==================== USER MANAGEMENT ====================

/**
 * Lấy tất cả users (Admin)
 * API: GET /api/users/getUsers
 */
export const getAllUsers = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.USERS.GET_ALL);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách người dùng!");
    }

    // Normalize roles in user data
    const users = (response.data || []).map((user) => ({
      ...user,
      role: normalizeRole(user.role),
    }));

    return users;
  } catch (error) {
    console.error("Error fetching all users:", error);
    throw {
      message: error.message || "Không thể lấy danh sách người dùng. Vui lòng thử lại!",
    };
  }
};

/**
 * Tìm kiếm users (Admin)
 * API: GET /api/users/search?searchTerm=...&page=0&size=10
 */
export const searchUsers = async (searchTerm = "", page = 0, size = 10) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.USERS.SEARCH, {
      params: { searchTerm, page, size },
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tìm kiếm người dùng!");
    }

    // Normalize roles in user data
    const users = (response.data?.content || response.data || []).map((user) => ({
      ...user,
      role: normalizeRole(user.role),
    }));

    return {
      users: users,
      totalElements: response.data?.totalElements || 0,
      totalPages: response.data?.totalPages || 0,
      currentPage: response.data?.number || 0,
      pageSize: response.data?.size || size,
    };
  } catch (error) {
    console.error("Error searching users:", error);

    // Fallback to GET_ALL if search endpoint doesn't exist
    if (error.response && error.response.status === 404) {
      try {
        const allUsers = await getAllUsers();
        // Filter locally if API doesn't support search
        const filteredUsers = searchTerm
            ? allUsers.filter((user) =>
                user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
            )
            : allUsers;

        return {
          users: filteredUsers.map((user) => ({
            ...user,
            role: normalizeRole(user.role),
          })),
          totalElements: filteredUsers.length,
          totalPages: 1,
          currentPage: 0,
          pageSize: filteredUsers.length,
        };
      } catch (fallbackError) {
        console.error("Error in fallback user search:", fallbackError);
        throw {
          message: "Không thể tìm kiếm người dùng. Vui lòng thử lại!",
        };
      }
    }

    throw {
      message: error.message || "Không thể tìm kiếm người dùng. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy users với pagination (Admin)
 * API: GET /api/users/getUsersPaginated?page=0&size=10
 */
export const getUsersPaginated = async (page = 0, size = 10) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.USERS.GET_PAGINATED, {
      params: { page, size },
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách người dùng!");
    }

    // Normalize roles in user data
    const users = (response.data?.content || response.data || []).map((user) => ({
      ...user,
      role: normalizeRole(user.role),
    }));

    return {
      users: users,
      totalElements: response.data?.totalElements || 0,
      totalPages: response.data?.totalPages || 0,
      currentPage: response.data?.number || 0,
      pageSize: response.data?.size || size,
    };
  } catch (error) {
    console.error("Error fetching paginated users:", error);
    throw {
      message: error.message || "Không thể lấy danh sách người dùng. Vui lòng thử lại!",
    };
  }
};

