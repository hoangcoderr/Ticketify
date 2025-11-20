import { apiClient } from "./api";
import { API_ENDPOINTS } from "../utils/constants";

const unwrapBaseResponse = (response, fallbackMessage) => {
  if (response?.status === "100") {
    return response.data;
  }
  throw new Error(response?.description || fallbackMessage);
};

export const requestPayout = async (eventId) => {
  if (!eventId) {
    throw new Error("Thiếu eventId để tạo lệnh rút tiền");
  }

  try {
    return await apiClient.post(API_ENDPOINTS.PAYOUTS.REQUEST, { eventId });
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.description ||
          error.response.data?.message ||
          "Không thể tạo lệnh rút tiền. Vui lòng thử lại!"
      );
    }
    throw new Error(error.message || "Không thể tạo lệnh rút tiền");
  }
};

export const getOrganizerPayouts = async ({
  status,
  page = 0,
  size = 10,
} = {}) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.PAYOUTS.ORGANIZER_LIST, {
      params: {
        status,
        page,
        size,
      },
    });
    return unwrapBaseResponse(
      response,
      "Không thể tải lịch sử lệnh rút tiền của bạn!"
    );
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.description ||
          error.response.data?.message ||
          "Không thể tải lịch sử lệnh rút tiền!"
      );
    }
    throw new Error(error.message || "Không thể tải dữ liệu lệnh rút tiền!");
  }
};

export const getAdminPayouts = async ({
  status,
  startDate,
  endDate,
  page = 0,
  size = 10,
} = {}) => {
  try {
    const response = await apiClient.get(API_ENDPOINTS.PAYOUTS.ADMIN_LIST, {
      params: {
        status,
        startDate,
        endDate,
        page,
        size,
      },
    });
    return unwrapBaseResponse(
      response,
      "Không thể tải danh sách lệnh rút tiền!"
    );
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.description ||
          error.response.data?.message ||
          "Không thể tải danh sách lệnh rút tiền!"
      );
    }
    throw new Error(error.message || "Không thể tải danh sách lệnh rút tiền!");
  }
};

export const updatePayoutStatus = async (payoutRequestId, { status, note }) => {
  if (!payoutRequestId) {
    throw new Error("Thiếu payoutRequestId để cập nhật trạng thái");
  }
  if (!status) {
    throw new Error("Thiếu trạng thái mới");
  }

  try {
    const response = await apiClient.put(
      API_ENDPOINTS.PAYOUTS.UPDATE_STATUS(payoutRequestId),
      {
        status,
        note,
      }
    );
    return unwrapBaseResponse(
      response,
      "Không thể cập nhật trạng thái lệnh rút tiền!"
    );
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.description ||
          error.response.data?.message ||
          "Không thể cập nhật trạng thái!"
      );
    }
    throw new Error(error.message || "Không thể cập nhật trạng thái!");
  }
};

