import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";
import { getCurrentUser } from "./authService";

/**
 * Tạo order mới
 * API: POST /api/orders
 * Requires: Authentication (Bearer token)
 */
export const createOrder = async (orderData) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || (!currentUser.id && !currentUser.userId)) {
      throw new Error("Người dùng chưa đăng nhập!");
    }
    
    const userId = currentUser.id || currentUser.userId;

    const response = await apiClient.post(API_ENDPOINTS.ORDERS.CREATE, {
      eventId: orderData.eventId,
      sessionId: orderData.sessionId,
      items: orderData.items.map(item => ({
        ticketTypeId: item.ticketId || item.ticketTypeId,
        quantity: item.quantity,
      })),
      customerEmail: orderData.customerEmail,
      customerName: orderData.customerName,
      customerPhone: orderData.customerPhone,
    }, {
      headers: {
        "X-User-Id": userId,
        "X-User-Email": orderData.customerEmail || currentUser.email,
        "X-User-Name": orderData.customerName || currentUser.fullName || currentUser.name,
      },
    });

    // OrderService có thể trả về OrderResponse trực tiếp hoặc wrapped
    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.id || response.orderId) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể tạo đơn hàng!");
  } catch (error) {
    console.error("Error creating order:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 400) {
        throw { message: errorData?.description || errorData?.message || "Dữ liệu không hợp lệ!" };
      } else {
        throw { message: errorData?.description || "Không thể tạo đơn hàng. Vui lòng thử lại!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể tạo đơn hàng. Vui lòng thử lại!" };
    }
  }
};

/**
 * Lấy thông tin order theo ID
 * API: GET /api/orders/{orderId}
 * Requires: Authentication (Bearer token)
 */
export const getOrderById = async (orderId) => {
  try {
    const currentUser = getCurrentUser();
    if (!currentUser || (!currentUser.id && !currentUser.userId)) {
      throw new Error("Người dùng chưa đăng nhập!");
    }
    
    const userId = currentUser.id || currentUser.userId;

    const response = await apiClient.get(API_ENDPOINTS.ORDERS.GET(orderId), {
      headers: {
        "X-User-Id": userId,
      },
    });

    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.id || response.orderId) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể lấy thông tin đơn hàng!");
  } catch (error) {
    console.error("Error getting order:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 404) {
        throw { message: "Không tìm thấy đơn hàng!" };
      } else {
        throw { message: errorData?.description || "Không thể lấy thông tin đơn hàng!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể lấy thông tin đơn hàng!" };
    }
  }
};

