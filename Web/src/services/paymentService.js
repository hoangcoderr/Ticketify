import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";

/**
 * Tạo payment request
 * API: POST /api/payments/create
 * Requires: Authentication (Bearer token)
 */
export const createPayment = async (paymentData) => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.PAYMENTS.CREATE, {
      orderId: paymentData.orderId,
      orderNumber: paymentData.orderNumber,
      customerUserId: paymentData.customerUserId,
      customerEmail: paymentData.customerEmail,
      customerName: paymentData.customerName,
      customerPhone: paymentData.customerPhone,
      amount: paymentData.amount,
      description: paymentData.description || `Thanh toán đơn hàng ${paymentData.orderNumber}`,
      currency: paymentData.currency || "VND",
      returnUrl: paymentData.returnUrl,
      cancelUrl: paymentData.cancelUrl,
      paymentMethod: paymentData.paymentMethod || "SEPAY_VA",
      orderInfo: paymentData.orderInfo,
    });

    // PaymentService trả về PaymentResponse
    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.paymentId || response.qrCodeUrl) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể tạo payment!");
  } catch (error) {
    console.error("Error creating payment:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 400) {
        throw { message: errorData?.description || errorData?.message || "Dữ liệu không hợp lệ!" };
      } else {
        throw { message: errorData?.description || "Không thể tạo payment. Vui lòng thử lại!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể tạo payment. Vui lòng thử lại!" };
    }
  }
};

/**
 * Lấy thông tin payment theo ID
 * API: GET /api/payments/{paymentId}
 * Requires: Authentication (Bearer token)
 */
export const getPaymentById = async (paymentId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_ID(paymentId));

    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.paymentId || response.qrCodeUrl) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể lấy thông tin payment!");
  } catch (error) {
    console.error("Error getting payment:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 404) {
        throw { message: "Không tìm thấy payment!" };
      } else {
        throw { message: errorData?.description || "Không thể lấy thông tin payment!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể lấy thông tin payment!" };
    }
  }
};

/**
 * Lấy thông tin payment theo reference code
 * API: GET /api/payments/reference/{reference}
 * Requires: Authentication (Bearer token)
 */
export const getPaymentByReference = async (reference) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_REFERENCE(reference));

    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.paymentId || response.qrCodeUrl) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể lấy thông tin payment!");
  } catch (error) {
    console.error("Error getting payment by reference:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 404) {
        throw { message: "Không tìm thấy payment!" };
      } else {
        throw { message: errorData?.description || "Không thể lấy thông tin payment!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể lấy thông tin payment!" };
    }
  }
};

/**
 * Lấy danh sách payments theo orderId
 * API: GET /api/payments/order/{orderId}
 * Requires: Authentication (Bearer token)
 */
export const getPaymentsByOrder = async (orderId, page = 0, limit = 10) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.PAYMENTS.GET_BY_ORDER(orderId), {
      params: { page, limit },
    });

    if (response.status === "100" && response.data) {
      return response.data;
    }
    if (response.payments) {
      return response;
    }
    
    throw new Error(response?.description || "Không thể lấy danh sách payments!");
  } catch (error) {
    console.error("Error getting payments by order:", error);
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        throw { message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!" };
      } else if (status === 404) {
        throw { message: "Không tìm thấy payments!" };
      } else {
        throw { message: errorData?.description || "Không thể lấy danh sách payments!" };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw { message: "Không thể lấy danh sách payments!" };
    }
  }
};

