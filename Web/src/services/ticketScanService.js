import { apiClient } from "./api";
import { getCurrentUser } from "./authService";

/**
 * Scan ticket QR code
 * API: POST /api/ticket-scans
 */
export const scanTicket = async (qrCodeData, eventId) => {
  try {
    const response = await apiClient.post("/ticket-scans", {
      qrCodeData,
      eventId,
    });

    if (response.status === "100" && response.data) {
      return response.data;
    }

    throw new Error(response?.description || "Không thể quét vé!");
  } catch (error) {
    console.error("Error scanning ticket:", error);
    
    if (error.response) {
      const errorData = error.response.data;
      throw {
        message: errorData?.description || errorData?.message || "Không thể quét vé!",
        data: errorData?.data || null,
      };
    }
    
    throw {
      message: error.message || "Không thể quét vé!",
    };
  }
};

/**
 * Get organizer's events
 * Combines: Get organizer by userId -> Get events by organizerId
 */
export const getMyOrganizerEvents = async () => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || !currentUser.id) {
      throw new Error("Người dùng chưa đăng nhập!");
    }

    // Step 1: Get organizer by userId
    let organizerResponse;
    try {
      organizerResponse = await apiClient.get(`/events/organizers/user/${currentUser.id}`);
    } catch (err) {
      // If 404 or organizer not found, return empty array
      if (err.response?.status === 404) {
        throw new Error("Bạn chưa đăng ký làm ban tổ chức!");
      }
      throw err;
    }
    
    if (!organizerResponse || organizerResponse.status !== "100") {
      throw new Error("Không tìm thấy thông tin ban tổ chức!");
    }

    const organizers = Array.isArray(organizerResponse.data) 
      ? organizerResponse.data 
      : (organizerResponse.data?.organizers || []);

    if (organizers.length === 0) {
      throw new Error("Bạn chưa đăng ký làm ban tổ chức!");
    }

    // Step 2: Get events by organizerId
    const organizerId = organizers[0].id || organizers[0].organizerId;
    const eventsResponse = await apiClient.get(`/events/by-organizer/${organizerId}`, {
      params: { page: 1, limit: 100 },
    });

    if (!eventsResponse || eventsResponse.status !== "100") {
      throw new Error("Không thể lấy danh sách sự kiện!");
    }

    // Handle different response formats
    let events = [];
    if (eventsResponse.data) {
      if (Array.isArray(eventsResponse.data)) {
        events = eventsResponse.data;
      } else if (Array.isArray(eventsResponse.data.events)) {
        events = eventsResponse.data.events;
      } else if (Array.isArray(eventsResponse.data.content)) {
        events = eventsResponse.data.content;
      }
    }

    return events;
  } catch (error) {
    console.error("Error fetching organizer events:", error);
    
    // Re-throw with clear message
    if (error.message?.includes("ban tổ chức")) {
      throw error;
    }
    
    throw {
      message: error.message || "Không thể lấy danh sách sự kiện!",
    };
  }
};
