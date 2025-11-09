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
    const response = await apiClient.get(API_ENDPOINTS.EVENTS, {
      params: { page, size },
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách sự kiện!");
    }

    // Handle different response formats
    let eventsArray = [];
    if (response.data) {
      if (Array.isArray(response.data)) {
        eventsArray = response.data;
      } else if (Array.isArray(response.data.content)) {
        eventsArray = response.data.content;
      } else if (response.data.events && Array.isArray(response.data.events)) {
        eventsArray = response.data.events;
      }
    }

    return {
      events: eventsArray,
      totalElements: response.data?.totalElements || eventsArray.length,
      totalPages: response.data?.totalPages || (eventsArray.length > 0 ? 1 : 0),
      currentPage: response.data?.number || page,
      pageSize: response.data?.size || size,
    };
  } catch (error) {
    console.error("Error fetching all events:", error);
    throw {
      message: error.message || "Không thể lấy danh sách sự kiện. Vui lòng thử lại!",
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
    formData.append("eventData", JSON.stringify({
      title: eventData.title,
      description: eventData.description,
      categoryId: eventData.categoryId,
      venueId: eventData.venueId,
      organizerId: eventData.organizerId,
      confirmationMessage: eventData.confirmationMessage || "",
      status: eventData.status || "DRAFT",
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
 * Thêm ảnh cho event (Admin)
 * API: POST /api/events/{eventId}/images
 */
export const addEventImages = async (eventId, imageFiles) => {
  try {
    const formData = new FormData();
    
    // Add multiple image files
    if (Array.isArray(imageFiles)) {
      imageFiles.forEach((file) => {
        formData.append("imageFile", file);
      });
    } else {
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

// ==================== CATEGORY MANAGEMENT ====================

/**
 * Lấy danh sách categories
 * API: GET /api/events/categories
 */
export const getCategories = async () => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.EVENT_CATEGORIES);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách category!");
    }

    return response.data || [];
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
    const response = await apiClient.post(API_ENDPOINTS.EVENT_CATEGORIES, {
      name: categoryData.name,
      description: categoryData.description,
      isActive: categoryData.isActive !== false, // Default true
    });

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo category!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating category:", error);
    throw {
      message: error.message || "Không thể tạo category. Vui lòng thử lại!",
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
    const response = await apiClient.get(API_ENDPOINTS.EVENT_VENUES);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể lấy danh sách venue!");
    }

    return response.data || [];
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
    const response = await apiClient.post(API_ENDPOINTS.EVENT_VENUES, venueData);

    if (!response || response.status !== "100") {
      throw new Error(response?.description || "Không thể tạo venue!");
    }

    return response.data;
  } catch (error) {
    console.error("Error creating venue:", error);
    throw {
      message: error.message || "Không thể tạo venue. Vui lòng thử lại!",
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
    const response = await apiClient.post(API_ENDPOINTS.EVENT_SESSIONS(eventId), {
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
    throw {
      message: error.message || "Không thể tạo session. Vui lòng thử lại!",
    };
  }
};

/**
 * Lấy thông tin session
 * API: GET /api/events/sessions/{sessionId}
 */
export const getSession = async (sessionId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.EVENT_SESSION_DETAIL(sessionId));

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

// Helper function to normalize role
const normalizeRole = (role) => {
  if (!role) return "user";
  const roleStr = String(role).replace("ROLE_", "").toLowerCase();
  return roleStr;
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

