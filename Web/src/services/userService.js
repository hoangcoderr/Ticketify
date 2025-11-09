import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";

// Convert role from backend format to frontend format
const normalizeRole = (role) => {
  if (!role) return "user";
  // Backend: "ROLE_ADMIN" or "ROLE_USER" or "ADMIN" or "USER"
  // Frontend: "admin" or "user"
  const roleStr = String(role).replace("ROLE_", "").toLowerCase();
  return roleStr;
};

// Format date from backend
const formatDate = (dateString) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return dateString;
  }
};

/**
 * Lấy thông tin user theo ID
 * API: GET /api/users/getUserById/{userId}
 * Requires: Authentication (Bearer token)
 */
export const getUserById = async (userId) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.USERS.GET_BY_ID(userId));

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy thông tin người dùng!"
      );
    }

    const userData = response.data;
    return {
      userId: userData.userId,
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      role: normalizeRole(userData.role),
      createdAt: userData.createdAt,
      createdAtFormatted: formatDate(userData.createdAt),
    };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 404) {
        throw {
          message: errorData?.description || "Người dùng không tồn tại!",
        };
      } else if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy thông tin người dùng. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy thông tin người dùng. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Lấy thông tin user theo email
 * API: GET /api/users/getUserByEmail/{email}
 * Requires: Authentication (Bearer token)
 */
export const getUserByEmail = async (email) => {
  try {
    // Encode email để xử lý các ký tự đặc biệt
    const encodedEmail = encodeURIComponent(email);
    const response = await apiClient.get(
      API_ENDPOINTS.USERS.GET_BY_EMAIL(encodedEmail)
    );

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Không thể lấy thông tin người dùng!"
      );
    }

    const userData = response.data;
    return {
      userId: userData.userId,
      fullName: userData.fullName,
      email: userData.email,
      phone: userData.phone,
      role: normalizeRole(userData.role),
      createdAt: userData.createdAt,
      createdAtFormatted: formatDate(userData.createdAt),
    };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 404) {
        throw {
          message: errorData?.description || "Người dùng không tồn tại!",
        };
      } else if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể lấy thông tin người dùng. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể lấy thông tin người dùng. Vui lòng thử lại!",
      };
    }
  }
};

/**
 * Cập nhật thông tin user
 * API: PUT /api/users/updateUser/{userId}
 * Body: { fullName?, email?, phone?, password? }
 */
export const updateUser = async (userId, userData) => {
  try {
    const response = await apiClient.put(
      API_ENDPOINTS.USERS.UPDATE(userId),
      {
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        password: userData.password, // Optional
      }
    );

    // Update endpoint trả về UserResponse trực tiếp (không có BaseResponse wrapper)
    // Nhưng có thể được wrap trong response object
    if (!response) {
      throw new Error("Không thể cập nhật thông tin người dùng!");
    }

    // Response có thể là:
    // 1. UserResponse trực tiếp (nếu backend trả về ResponseEntity<UserResponse>)
    // 2. Có wrapper { data: UserResponse } (nếu có BaseResponse)
    // 3. Hoặc response chính là UserResponse
    let userResponse;
    if (response.data) {
      // Có wrapper
      userResponse = response.data;
    } else if (response.userId) {
      // Response chính là UserResponse
      userResponse = response;
    } else {
      throw new Error("Định dạng response không hợp lệ!");
    }
    
    return {
      userId: userResponse.userId,
      fullName: userResponse.fullName,
      email: userResponse.email,
      phone: userResponse.phone,
      role: normalizeRole(userResponse.role),
      createdAt: userResponse.createdAt,
      createdAtFormatted: formatDate(userResponse.createdAt),
    };
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 404) {
        throw {
          message: errorData?.description || "Người dùng không tồn tại!",
        };
      } else if (status === 409) {
        // Email or phone already exists
        throw {
          message:
            errorData?.description ||
            "Email hoặc số điện thoại đã được sử dụng!",
        };
      } else if (status === 400) {
        // Validation error
        throw {
          message:
            errorData?.description ||
            "Thông tin không hợp lệ. Vui lòng kiểm tra lại!",
        };
      } else if (status === 401) {
        throw {
          message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!",
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Không thể cập nhật thông tin. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      throw { message: error.message };
    } else {
      throw {
        message: "Không thể cập nhật thông tin. Vui lòng thử lại!",
      };
    }
  }
};

