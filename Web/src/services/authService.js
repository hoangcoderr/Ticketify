import { MOCK_USERS } from "../mock/userMockData";

const CURRENT_USER_KEY = "ticketbox_current_user";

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

// Lưu thông tin user vào localStorage
export const setCurrentUser = (user) => {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
};

// Xóa thông tin user khỏi localStorage
export const clearCurrentUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

// Đăng nhập
export const login = (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Tìm user trong MOCK_USERS
      const user = findUserByEmail(email);

      if (!user) {
        reject({ message: "Email không tồn tại!" });
        return;
      }

      if (user.password !== password) {
        reject({ message: "Mật khẩu không chính xác!" });
        return;
      }

      // Chỉ lưu thông tin cơ bản (không có password và tickets) vào localStorage
      const userSession = {
        id: user.id,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };

      setCurrentUser(userSession);
      resolve(userSession);
    }, 800);
  });
};

// Đăng ký - CHỈ cho phép đăng ký nếu email đã có trong MOCK_USERS
export const register = (userData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Kiểm tra email đã tồn tại trong MOCK_USERS
      const existingUser = findUserByEmail(userData.email);
      if (existingUser) {
        reject({
          message: "Email đã được sử dụng! Vui lòng sử dụng email khác.",
        });
        return;
      }

      // Trong thực tế, bạn sẽ gửi request tạo user mới lên server
      // Ở đây chỉ mock, không cho phép đăng ký user mới
      reject({
        message:
          "Tính năng đăng ký tạm thời không khả dụng. Vui lòng sử dụng tài khoản demo.",
      });
    }, 800);
  });
};

// Đăng xuất
export const logout = () => {
  clearCurrentUser();
};

// Kiểm tra user đã đăng nhập chưa
export const isAuthenticated = () => {
  return getCurrentUser() !== null;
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
