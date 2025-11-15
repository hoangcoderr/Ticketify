import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";

/**
 * Lấy danh sách vé của user
 * API: GET /api/tickets/users/{userId}?page=0&size=10
 * Requires: Authentication (Bearer token)
 */
export const getTicketsByUser = async (userId, page = 0, size = 10) => {
    try {
    const response = await apiClient.get(
      `${API_ENDPOINTS.TICKETS.GET_BY_USER(userId)}?page=${page}&size=${size}`
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy danh sách vé!"
      );
    }

    // Response có dạng Page<TicketResponse>
    const pageData = response.data;
    console.log("[ticketService] API response:", response);
    console.log("[ticketService] Page data:", pageData);
    console.log("[ticketService] Content:", pageData?.content);
    
    return {
      tickets: pageData?.content || [],
      totalElements: pageData?.totalElements || 0,
      totalPages: pageData?.totalPages || 0,
      currentPage: pageData?.number ?? 0,
      pageSize: pageData?.size || size,
      hasNext: !(pageData?.last ?? true),
      hasPrevious: !(pageData?.first ?? true),
    };
    } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 404) {
        throw {
          message: errorData?.description || "Không tìm thấy vé nào!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy danh sách vé. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy danh sách vé. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Lấy thông tin chi tiết vé
 * API: GET /api/tickets/{ticketId}
 * Requires: Authentication (Bearer token)
 */
export const getTicketDetail = async (ticketId) => {
    try {
    const response = await apiClient.get(
      API_ENDPOINTS.TICKETS.GET_DETAIL(ticketId)
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy thông tin vé!"
      );
    }

    return response.data;
    } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 404) {
        throw {
          message: errorData?.description || "Không tìm thấy vé!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy thông tin vé. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy thông tin vé. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Lấy thông tin chi tiết vé kèm QR code
 * API: GET /api/tickets/{ticketId}/info
 * Requires: Authentication (Bearer token)
 */
export const getTicketInfo = async (ticketId) => {
    try {
    const response = await apiClient.get(
      API_ENDPOINTS.TICKETS.GET_INFO(ticketId)
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy thông tin vé!"
      );
    }

    return response.data;
    } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 404) {
        throw {
          message: errorData?.description || "Không tìm thấy vé!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy thông tin vé. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy thông tin vé. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Generate QR code cho vé
 * API: POST /api/tickets/{ticketId}/qr-code?withImage=true
 * Requires: Authentication (Bearer token)
 */
export const generateTicketQrCode = async (ticketId, withImage = true) => {
    try {
    const response = await apiClient.post(
      `${API_ENDPOINTS.TICKETS.QR_CODE(ticketId)}?withImage=${withImage}`
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể tạo QR code!"
      );
    }

    return response.data;
    } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 404) {
        throw {
          message: errorData?.description || "Không tìm thấy vé!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể tạo QR code. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể tạo QR code. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Lấy QR code của vé (có thể generate nếu chưa có)
 * API: GET /api/tickets/{ticketId}/qr-code?withImage=true
 * Requires: Authentication (Bearer token)
 */
export const getTicketQrCode = async (ticketId, withImage = true) => {
    try {
    // Thử fetch QR code đã có
    const response = await apiClient.get(
      `${API_ENDPOINTS.TICKETS.QR_CODE(ticketId)}?withImage=${withImage}`
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy QR code!"
      );
    }

    return response.data;
    } catch (error) {
    // Nếu không tìm thấy QR code (404), thử generate mới
    if (error.response && error.response.status === 404) {
      console.log("[ticketService] QR code not found, generating new one...");
      try {
        return await generateTicketQrCode(ticketId, withImage);
      } catch (genError) {
        console.error("[ticketService] Error generating QR code:", genError);
        throw {
          message: genError.message || "Không thể tạo QR code!",
        };
      }
    }
    
    // Xử lý các lỗi khác
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy QR code. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy QR code. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Lấy danh sách vé theo order
 * API: GET /api/tickets/orders/{orderId}
 * Requires: Authentication (Bearer token)
 */
export const getTicketsByOrder = async (orderId) => {
    try {
    const response = await apiClient.get(
      API_ENDPOINTS.TICKETS.GET_BY_ORDER(orderId)
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy danh sách vé!"
      );
    }

    return response.data || [];
    } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 404) {
        throw {
          message: errorData?.description || "Không tìm thấy vé!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy danh sách vé. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy danh sách vé. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Hoàn vé
 * API: POST /api/tickets/refund
 * Requires: Authentication (Bearer token)
 */
export const refundTicket = async (refundRequest) => {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.TICKETS.REFUND,
      refundRequest
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể hoàn vé!"
      );
    }

    return response.data;
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else if (status === 400) {
        throw {
          message:
            errorData?.description ||
            "Thông tin không hợp lệ. Vui lòng kiểm tra lại!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể hoàn vé. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể hoàn vé. Vui lòng thử lại!",
      };
    }
  }
};
