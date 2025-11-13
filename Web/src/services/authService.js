import { MOCK_USERS } from "../mock/userMockData";
import { apiClient } from "./api";
import { API_ENDPOINTS, GOOGLE_OAUTH_CONFIG, GOOGLE_AUTH_URL } from "../utils/constants";

const CURRENT_USER_KEY = "ticketbox_current_user";
const TOKEN_KEY = "ticketbox_jwt_token";

// Tìm user theo email từ MOCK_USERS
export const findUserByEmail = (email) => {
  return MOCK_USERS.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
};

// Lấy thông tin user hiện tại từ localStorage
export const getCurrentUser = () => {
  const userStr = localStorage.getItem(CURRENT_USER_KEY);
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error("Error parsing current user:", error);
      return null;
    }
  }
  return null;
};

export const getGoogleAuthUrl = () => {
  const params = new URLSearchParams({
    client_id: GOOGLE_OAUTH_CONFIG.CLIENT_ID,
    redirect_uri: GOOGLE_OAUTH_CONFIG.REDIRECT_URI,
    response_type: GOOGLE_OAUTH_CONFIG.RESPONSE_TYPE,
    scope: GOOGLE_OAUTH_CONFIG.SCOPE,
    access_type: GOOGLE_OAUTH_CONFIG.ACCESS_TYPE,
    prompt: GOOGLE_OAUTH_CONFIG.PROMPT,
  });

  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
};

/**
 * Xử lý Google callback với authorization code
 * API: POST http://localhost:8000/api/users/auth/oauth2/google/callback
 */
export const handleGoogleCallback = async (code) => {
  try {
    console.log("🔐 Sending authorization code to backend:", code);
    
    const response = await apiClient.post(
      API_ENDPOINTS.AUTH.GOOGLE_CALLBACK,
      { code }
    );

    console.log("✅ Backend response:", response);

    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Đăng nhập Google thất bại!"
      );
    }

    const { token, expiredIn, userId, email, fullName, role, profilePicture, isNewUser } = response.data;

    if (!token) {
      throw new Error("Không nhận được token từ server!");
    }

    // Save token
    setToken(token);

    // Decode token to get full user info
    const decoded = decodeJWT(token);
    if (!decoded) {
      throw new Error("Không thể decode token!");
    }

    // Create user session
    const userSession = {
      id: userId || decoded.id,
      email: email || decoded.email,
      fullName: fullName || decoded.name,
      role: normalizeRole(role || decoded.role),
      profilePicture: profilePicture,
      createdAt: expiredIn ? new Date(expiredIn).toISOString() : new Date().toISOString(),
    };

    // Save user session
    setCurrentUser(userSession);

    console.log("✅ User session created:", userSession);
    console.log("✅ Is new user:", isNewUser);

    return {
      user: userSession,
      isNewUser
    };
  } catch (error) {
    console.error("❌ Google callback error:", error);
    
    if (error.response) {
      const errorData = error.response.data;
      throw new Error(
        errorData?.description || "Đăng nhập Google thất bại!"
      );
    } else if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error("Đăng nhập Google thất bại. Vui lòng thử lại!");
    }
  }
};

/**
 * Đăng nhập bằng Google (Alternative flow - using access token directly)
 * API: POST http://localhost:8000/api/users/auth/oauth2/google
 */
export const loginWithGoogleToken = async (accessToken) => {
  try {
    const response = await apiClient.post(
      API_ENDPOINTS.AUTH.GOOGLE_TOKEN,
      { accessToken }
    );

    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Đăng nhập Google thất bại!"
      );
    }

    const { token, expiredIn } = response.data;

    if (!token) {
      throw new Error("Không nhận được token từ server!");
    }

    // Save token
    setToken(token);

    // Fetch user info
    const user = await getCurrentUser();

    return user;
  } catch (error) {
    console.error("❌ Google login error:", error);
    
    if (error.response) {
      const errorData = error.response.data;
      throw new Error(
        errorData?.description || "Đăng nhập Google thất bại!"
      );
    } else if (error.message) {
      throw new Error(error.message);
    } else {
      throw new Error("Đăng nhập Google thất bại. Vui lòng thử lại!");
    }
  }
};

// Lưu thông tin user vào localStorage
export const setCurrentUser = (user) => {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
};

// Xóa thông tin user khỏi localStorage
export const clearCurrentUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Token Management
export const getToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

// Decode JWT token to extract user information
export const decodeJWT = (token) => {
  try {
    // JWT format: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Invalid token format");
    }

    // Decode payload (base64url)
    const payload = parts[1];
    // Replace URL-safe characters
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    // Add padding if needed
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const decoded = atob(padded);
    const parsed = JSON.parse(decoded);

    return {
      id: parsed.id || parsed.sub, // userId from claims or subject
      email: parsed.name || parsed.email, // email from name claim
      role: parsed.role || "", // role from claim
      exp: parsed.exp, // expiration timestamp
    };
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

// Check if token is expired
export const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) return true;

    // exp is in seconds, Date.now() is in milliseconds
    const expirationTime = decoded.exp * 1000;
    const currentTime = Date.now();

    return currentTime >= expirationTime;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    return true;
  }
};

// Convert role from backend format to frontend format
const normalizeRole = (role) => {
  if (!role) return "user";
  // Backend: "ROLE_ADMIN" or "ROLE_USER"
  // Frontend: "admin" or "user"
  return role.replace("ROLE_", "").toLowerCase();
};

// Đăng nhập
// API: POST http://localhost:8000/api/users/auth/login
// Body: { "email": "...", "password": "..." }
export const login = async (email, password) => {
  try {
    // Call real API - khớp với Postman collection
    const response = await apiClient.post(API_ENDPOINTS.AUTH.LOGIN, {
      email,
      password,
    });

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Đăng nhập thất bại. Vui lòng thử lại!"
      );
    }

    const { token, expiredIn } = response.data;

    if (!token) {
      throw new Error("Không nhận được token từ server!");
      }

    // Save token
    setToken(token);

    // Decode token to get user info
    const decoded = decodeJWT(token);
    if (!decoded) {
      throw new Error("Không thể decode token!");
    }

    // Create user session
      const userSession = {
      id: decoded.id,
      email: decoded.email,
      role: normalizeRole(decoded.role),
      createdAt: expiredIn ? new Date(expiredIn).toISOString() : new Date().toISOString(),
      };

    // Save user session
      setCurrentUser(userSession);

    return userSession;
  } catch (error) {
    // Handle different error types
    if (error.response) {
      // API returned error response
      const status = error.response.status;
      const errorData = error.response.data;
      
      if (status === 401) {
        // Hiển thị message từ API (có thể là "Invalid Username or Password")
        const errorMessage = errorData?.description || errorData?.message || "Email hoặc mật khẩu không chính xác!";
        throw { 
          message: errorMessage
        };
      } else if (status === 500) {
        throw { 
          message: errorData?.description || "Lỗi server. Vui lòng thử lại sau!" 
        };
      } else {
        throw {
          message:
            errorData?.description ||
            "Đăng nhập thất bại. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      // Network error or other error
      if (error.isNetworkError || error.message.includes("fetch")) {
        throw {
          message: "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!",
        };
      }
      throw { message: error.message };
    } else {
      throw { message: "Đăng nhập thất bại. Vui lòng thử lại!" };
    }
  }
};

// Đăng ký
// API: POST http://localhost:8000/api/users/auth/signup
// Body: { "email": "...", "password": "..." }
export const register = async (userData) => {
  try {
    // Call real API - khớp với Postman collection
    const response = await apiClient.post(API_ENDPOINTS.AUTH.REGISTER, {
      email: userData.email,
      password: userData.password,
    });

    // Check response format (status: "100" = success)
    if (!response || response.status !== "100" || !response.data) {
      throw new Error(
        response?.description || "Đăng ký thất bại. Vui lòng thử lại!"
      );
    }

    // Return user data from response
    const userResponse = response.data;
    return {
      userId: userResponse.userId,
      email: userResponse.email,
      fullName: userResponse.fullName,
      phone: userResponse.phone,
      role: normalizeRole(userResponse.role),
      createdAt: userResponse.createdAt,
    };
  } catch (error) {
    // Handle different error types
    if (error.response) {
      // API returned error response
      const status = error.response.status;
      const errorData = error.response.data;

      if (status === 409) {
        // Email already exists - HTTP 409 Conflict
        throw {
          message:
            errorData?.description ||
            "Email đã được sử dụng! Vui lòng sử dụng email khác.",
        };
      } else if (status === 400) {
        // Validation error - HTTP 400 Bad Request
        throw {
          message:
            errorData?.description ||
            "Thông tin không hợp lệ. Vui lòng kiểm tra lại!",
        };
      } else if (status === 500) {
        // Server error - HTTP 500 Internal Server Error
        // Check if it's actually an email exists error (fallback)
        const errorMessage = errorData?.description || "";
        if (
          errorMessage.toLowerCase().includes("email already exists") ||
          errorMessage.toLowerCase().includes("email đã tồn tại") ||
          errorMessage.toLowerCase().includes("email_already_exists")
        ) {
          throw {
          message: "Email đã được sử dụng! Vui lòng sử dụng email khác.",
          };
      }
        throw {
          message: errorData?.description || "Lỗi server. Vui lòng thử lại sau!",
        };
      } else {
        // Other HTTP errors
        throw {
          message:
            errorData?.description ||
            "Đăng ký thất bại. Vui lòng thử lại!",
        };
      }
    } else if (error.message) {
      // Network error or other error
      if (error.isNetworkError || error.message.includes("fetch")) {
        throw {
        message:
            "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng!",
        };
      }
      throw { message: error.message };
    } else {
      throw { message: "Đăng ký thất bại. Vui lòng thử lại!" };
    }
  }
};

// Đăng xuất
export const logout = () => {
  clearCurrentUser();
  setToken(null);
};

// Kiểm tra user đã đăng nhập chưa
export const isAuthenticated = () => {
  const token = getToken();
  const user = getCurrentUser();

  // Must have both token and user session
  if (!token || !user) {
    return false;
  }

  // Check if token is expired
  if (isTokenExpired(token)) {
    // Auto logout if token expired
    logout();
    return false;
  }

  return true;
};

// Lấy tickets của user từ MOCK_USERS bằng email
export const getUserTicketsByEmail = (email) => {
  const user = findUserByEmail(email);
  return user ? user.tickets : [];
};

// Lấy tickets của user từ MOCK_USERS bằng ID
export const getUserTickets = (userId) => {
  const user = MOCK_USERS.find((u) => u.id === userId);
  return user ? user.tickets : [];
};

// Lấy thông tin user đầy đủ từ MOCK_USERS (bao gồm tickets)
export const getUserFullInfo = (email) => {
  const user = findUserByEmail(email);
  if (!user) return null;

  // Trả về user không có password
  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
