import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import {
  getAdminPayouts,
  updatePayoutStatus,
} from "../../services/payoutService";

const DEFAULT_FILTERS = {
  status: "ALL",
  startDate: "",
  endDate: "",
};

const pageSize = 10;

const payoutStatusConfig = {
  PENDING: {
    label: "Chưa xử lý",
    className: "bg-yellow-500/10 text-yellow-300 border border-yellow-500/30",
  },
  PROCESSING: {
    label: "Đang xử lý",
    className: "bg-blue-500/10 text-blue-300 border border-blue-500/30",
  },
  COMPLETED: {
    label: "Đã xử lý",
    className:
      "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30",
  },
  FAILED: {
    label: "Thất bại",
    className: "bg-red-500/10 text-red-300 border border-red-500/30",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "bg-gray-500/10 text-gray-300 border border-gray-500/30",
  },
};

const formatCurrency = (amount, currency = "VND") => {
  const safeValue =
    typeof amount === "number" ? amount : Number(amount) || 0;
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency,
  }).format(safeValue);
};

const formatDateTime = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("vi-VN", {
      hour12: false,
    });
  } catch (error) {
    return value;
  }
};

const PayoutManagement = () => {
  const [payouts, setPayouts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalItems: 0,
  });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS);
  const [filterDraft, setFilterDraft] = useState(DEFAULT_FILTERS);
  const [updatingPayoutId, setUpdatingPayoutId] = useState(null);

  const hasMorePages = useMemo(
    () => pagination.totalPages > page + 1,
    [pagination, page]
  );

  const fetchPayouts = useCallback(
    async (pageToLoad = 0, { append = false } = {}) => {
      setLoading(true);
      setError("");
      try {
        const statusParam =
          appliedFilters.status === "ALL" ? undefined : appliedFilters.status;
        const data = await getAdminPayouts({
          status: statusParam,
          startDate: appliedFilters.startDate || undefined,
          endDate: appliedFilters.endDate || undefined,
          page: pageToLoad,
          size: pageSize,
        });
        const nextItems = data?.payouts || [];
        setPayouts((prev) =>
          append && pageToLoad !== 0 ? [...prev, ...nextItems] : nextItems
        );
        setPagination(
          data?.pagination || {
            currentPage: pageToLoad,
            totalPages: pageToLoad + 1,
            totalItems: nextItems.length,
          }
        );
        setPage(pageToLoad);
      } catch (err) {
        console.error("Failed to load payouts:", err);
        setError(err.message || "Không thể tải danh sách lệnh rút tiền!");
        if (!append || pageToLoad === 0) {
          setPayouts([]);
          setPagination({
            currentPage: 0,
            totalPages: 0,
            totalItems: 0,
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [appliedFilters]
  );

  useEffect(() => {
    fetchPayouts(0);
  }, [fetchPayouts]);

  const handleApplyFilters = () => {
    setAppliedFilters(filterDraft);
  };

  const handleResetFilters = () => {
    setFilterDraft(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
  };

  const handleUpdateStatus = async (payoutRequestId, nextStatus) => {
    if (!payoutRequestId) return;
    let note;
    if (nextStatus === "FAILED") {
      note = window.prompt("Nhập lý do thất bại", "");
      if (note === null) return;
    }
    setUpdatingPayoutId(payoutRequestId);
    setError("");
    setSuccess("");
    try {
      await updatePayoutStatus(payoutRequestId, {
        status: nextStatus,
        note,
      });
      setSuccess("Cập nhật trạng thái thành công!");
      fetchPayouts(0);
    } catch (err) {
      console.error("Failed to update payout status:", err);
      setError(
        err.message || "Không thể cập nhật trạng thái lệnh rút tiền!"
      );
    } finally {
      setUpdatingPayoutId(null);
    }
  };

  const renderStatusBadge = (status) => {
    const config =
      payoutStatusConfig[status] || payoutStatusConfig["CANCELLED"];
    return (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
      >
        {config.label}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex">
      <AdminSidebar />
      <div className="flex-1 ml-64">
        <AdminHeader
          title="Quản lý lệnh rút tiền"
          subtitle="Theo dõi và duyệt các yêu cầu rút tiền của ban tổ chức"
          align="left"
        />
        <div className="p-8 space-y-6">
          {(error || success) && (
            <div className="space-y-3">
              {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
                  <ShieldAlert className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{success}</span>
                </div>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Wallet className="h-6 w-6 text-indigo-300" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Bộ lọc</h2>
                <p className="text-sm text-gray-400">
                  Lọc theo trạng thái và thời gian tạo lệnh.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1">
                <label className="block text-xs uppercase tracking-wide text-gray-400 mb-1">
                  Trạng thái
                </label>
                <select
                  value={filterDraft.status}
                  onChange={(e) =>
                    setFilterDraft((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-gray-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                >
                  {Object.keys(payoutStatusConfig).map((status) => (
                    <option key={status} value={status}>
                      {payoutStatusConfig[status].label}
                    </option>
                  ))}
                  <option value="ALL">Tất cả</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-400 mb-1">
                  Từ ngày
                </label>
                <input
                  type="datetime-local"
                  value={filterDraft.startDate}
                  onChange={(e) =>
                    setFilterDraft((prev) => ({
                      ...prev,
                      startDate: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-gray-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-gray-400 mb-1">
                  Đến ngày
                </label>
                <input
                  type="datetime-local"
                  value={filterDraft.endDate}
                  onChange={(e) =>
                    setFilterDraft((prev) => ({
                      ...prev,
                      endDate: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-white/10 bg-gray-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/60"
                />
              </div>
              <div className="flex items-end gap-3">
                <button
                  type="button"
                  onClick={handleApplyFilters}
                  className="flex-1 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:from-indigo-600 hover:to-blue-700"
                >
                  Áp dụng
                </button>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="flex-1 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-gray-200 transition hover:bg-white/5"
                >
                  Xóa lọc
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold">Danh sách lệnh rút</h2>
                <p className="text-sm text-gray-400">
                  Tổng cộng {pagination.totalItems.toLocaleString("vi-VN")} lệnh
                  (trang {page + 1}/{Math.max(pagination.totalPages, 1)}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => fetchPayouts(0)}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-gray-100 transition hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Làm mới
              </button>
            </div>
            {loading && payouts.length === 0 ? (
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-300" />
              </div>
            ) : payouts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-white/10 text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-gray-400">
                      <th className="px-4 py-3">Mã lệnh</th>
                      <th className="px-4 py-3">Sự kiện</th>
                      <th className="px-4 py-3">Ban tổ chức</th>
                      <th className="px-4 py-3">Số tiền</th>
                      <th className="px-4 py-3">Trạng thái</th>
                      <th className="px-4 py-3">Cập nhật</th>
                      <th className="px-4 py-3">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {payouts.map((payout) => {
                      const status = (payout.status || "").toUpperCase();
                      const canMarkProcessing = status === "PENDING";
                      const canMarkCompleted =
                        status === "PENDING" || status === "PROCESSING";
                      const canMarkFailed =
                        status === "PENDING" || status === "PROCESSING";
                      return (
                        <tr key={payout.payoutRequestId}>
                          <td className="px-4 py-3 font-mono text-xs text-gray-400">
                            {payout.payoutRequestId}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-white">
                              {payout.eventTitle || payout.eventId}
                            </p>
                            <p className="text-xs text-gray-400">
                              {payout.bankName
                                ? `${payout.bankName} • ${
                                    payout.bankAccountNumberMasked || ""
                                  }`
                                : "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm text-white">
                              {payout.organizerName || "—"}
                            </p>
                            <p className="text-xs text-gray-400">
                              {payout.organizerEmail || "—"}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-emerald-300">
                              {formatCurrency(
                                payout.netPayoutAmount ?? payout.totalRevenue,
                                payout.currency || "VND"
                              )}
                            </p>
                            <p className="text-xs text-gray-400">
                              Phí nền tảng:{" "}
                              {formatCurrency(
                                payout.platformFee,
                                payout.currency || "VND"
                              )}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            {renderStatusBadge(status)}
                          </td>
                          <td className="px-4 py-3 text-sm text-white">
                            {formatDateTime(payout.updatedAt || payout.createdAt)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              {canMarkProcessing && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStatus(
                                      payout.payoutRequestId,
                                      "PROCESSING"
                                    )
                                  }
                                  disabled={
                                    updatingPayoutId === payout.payoutRequestId
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-blue-400/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-200 hover:bg-blue-500/20 disabled:opacity-50"
                                >
                                  <Clock className="h-4 w-4" />
                                  Đang xử lý
                                </button>
                              )}
                              {canMarkCompleted && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStatus(
                                      payout.payoutRequestId,
                                      "COMPLETED"
                                    )
                                  }
                                  disabled={
                                    updatingPayoutId === payout.payoutRequestId
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  Đã chuyển
                                </button>
                              )}
                              {canMarkFailed && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateStatus(
                                      payout.payoutRequestId,
                                      "FAILED"
                                    )
                                  }
                                  disabled={
                                    updatingPayoutId === payout.payoutRequestId
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                                >
                                  <ShieldAlert className="h-4 w-4" />
                                  Đánh dấu lỗi
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                Không có lệnh rút tiền nào phù hợp bộ lọc.
              </div>
            )}
            {hasMorePages && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => fetchPayouts(page + 1, { append: true })}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-100 transition hover:text-white disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang tải...
                    </>
                  ) : (
                    "Tải thêm"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayoutManagement;

