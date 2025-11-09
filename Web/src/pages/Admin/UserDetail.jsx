import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  ArrowLeft,
  Mail,
  Shield,
  User as UserIcon,
  Ticket,
  TrendingUp,
  DollarSign,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getCurrentUser } from "../../services/authService";
import { getUserById } from "../../services/userService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import { Loader2, AlertCircle } from "lucide-react";

const UserDetail = () => {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedTicket, setExpandedTicket] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check admin permission
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/");
      return;
    }

    // Fetch user from API
    const fetchUser = async () => {
      try {
        setLoading(true);
        setError("");
        const userData = await getUserById(userId);
        setUser(userData);
      } catch (err) {
        console.error("Error fetching user:", err);
        setError(err.message || "Không thể tải thông tin người dùng!");
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUser();
    }
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Đang tải thông tin người dùng...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-8 text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-3">Lỗi</h3>
          <p className="text-gray-400 mb-6">{error || "Không tìm thấy người dùng"}</p>
          <button
            onClick={() => navigate("/admin/users")}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-semibold"
          >
            Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  const getRoleBadge = (role) => {
    // Normalize role: ROLE_ADMIN -> admin, ROLE_USER -> user
    const normalizedRole = role?.replace("ROLE_", "").toLowerCase() || "user";
    
    if (normalizedRole === "admin") {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium rounded-full bg-purple-500/10 text-purple-400">
          <Shield className="w-4 h-4" />
          Admin
        </span>
      );
    }
    return null;
  };

  const getTotalTickets = () => {
    if (!user.tickets || user.tickets.length === 0) return 0;
    return user.tickets.reduce((total, ticket) => total + ticket.quantity, 0);
  };

  const getTotalSpent = () => {
    if (!user.tickets || user.tickets.length === 0) return 0;
    return user.tickets.reduce((total, ticket) => total + ticket.totalPrice, 0);
  };

  const getConfirmedTickets = () => {
    if (!user.tickets || user.tickets.length === 0) return 0;
    return user.tickets.filter((t) => t.status === "confirmed").length;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      confirmed: {
        bg: "bg-green-500/10",
        text: "text-green-400",
        label: "Đã xác nhận",
      },
      pending: {
        bg: "bg-yellow-500/10",
        text: "text-yellow-400",
        label: "Chờ xác nhận",
      },
      cancelled: {
        bg: "bg-red-500/10",
        text: "text-red-400",
        label: "Đã hủy",
      },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}
      >
        {config.label}
      </span>
    );
  };

  const getAvatarColor = (email) => {
    if (!email) email = "";
    const colors = [
      "from-blue-500 to-blue-600",
      "from-green-500 to-emerald-600",
      "from-purple-500 to-purple-600",
      "from-pink-500 to-pink-600",
      "from-orange-500 to-orange-600",
      "from-red-500 to-red-600",
    ];
    const index = email.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const toggleTicketExpand = (ticketId) => {
    setExpandedTicket(expandedTicket === ticketId ? null : ticketId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="ml-64">
        {/* Header */}
        <header className="border-b border-white/10 bg-gray-900/50 backdrop-blur-sm">
          <div className="px-8 py-6">
            <div className="flex items-center gap-4">
              <Link
                to="/admin/users"
                className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Chi tiết người dùng
                </h1>
                <p className="text-sm text-gray-400 mt-1">
                  Thông tin và lịch sử đặt vé
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-8">
          {/* User Info Card */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-6">
            <div className="flex items-start gap-6">
              <div
                className={`flex items-center justify-center w-20 h-20 bg-gradient-to-br ${getAvatarColor(
                  user.email || ""
                )} rounded-full text-white font-bold text-2xl flex-shrink-0`}
              >
                {(user.fullName || user.email || "U").charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-white">
                    {user.fullName || user.email || `User #${user.userId}`}
                  </h2>
                  {getRoleBadge(user.role)}
                </div>
                <div className="space-y-2">
                  {user.fullName && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <UserIcon className="w-4 h-4 text-gray-400" />
                      <span>{user.fullName}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-300">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <span className="text-gray-400">📞</span>
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-300">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>Tham gia từ {user.createdAtFormatted || (user.createdAt ? new Date(user.createdAt).toLocaleDateString("vi-VN") : "N/A")}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-400">Tổng vé đã mua</p>
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <Ticket className="w-5 h-5 text-green-400" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white">
                {getTotalTickets()}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {getConfirmedTickets()} đã xác nhận
              </p>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-400">Tổng chi tiêu</p>
                <div className="p-2 bg-orange-500/10 rounded-lg">
                  <DollarSign className="w-5 h-5 text-orange-400" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                {formatCurrency(getTotalSpent())}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Trung bình{" "}
                {formatCurrency(getTotalSpent() / (user.tickets?.length || 1))}{" "}
                / vé
              </p>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-gray-400">Số đơn đặt vé</p>
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
              </div>
              <p className="text-3xl font-bold text-white">
                {user.tickets?.length || 0}
              </p>
              <p className="text-xs text-gray-400 mt-1">Đơn hàng</p>
            </div>
          </div>

          {/* Ticket History - Hiện tại API chưa có tickets, sẽ hiển thị empty state */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">Lịch sử đặt vé</h2>
              <p className="text-sm text-gray-400 mt-1">
                {user.tickets?.length || 0} đơn đặt vé
              </p>
            </div>

            <div className="divide-y divide-white/10">
              {user.tickets && user.tickets.length > 0 ? (
                user.tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="p-6 hover:bg-white/5 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {/* Event Image */}
                      <img
                        src={ticket.eventImage}
                        alt={ticket.eventTitle}
                        className="w-24 h-24 rounded-lg object-cover flex-shrink-0"
                      />

                      {/* Ticket Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-white mb-1 truncate">
                              {ticket.eventTitle}
                            </h3>
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs font-mono text-green-400">
                                {ticket.id}
                              </span>
                              {getStatusBadge(ticket.status)}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Calendar className="w-4 h-4" />
                            <span>{ticket.eventDate}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span>{ticket.eventTime}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-400">
                            <Ticket className="w-4 h-4" />
                            <span>{ticket.quantity} vé</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                          <MapPin className="w-4 h-4 flex-shrink-0" />
                          <span className="truncate">
                            {ticket.eventLocation}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-400">Loại vé</p>
                            <p className="text-sm font-medium text-white">
                              {ticket.ticketCategory}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-400 text-right">
                              Tổng tiền
                            </p>
                            <p className="text-lg font-bold text-green-400">
                              {formatCurrency(ticket.totalPrice)}
                            </p>
                          </div>
                        </div>

                        {/* Expandable Details */}
                        <button
                          onClick={() => toggleTicketExpand(ticket.id)}
                          className="flex items-center gap-2 mt-3 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                          {expandedTicket === ticket.id ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Thu gọn
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Xem thêm
                            </>
                          )}
                        </button>

                        {expandedTicket === ticket.id && (
                          <div className="mt-3 p-4 bg-gray-900/50 rounded-lg border border-white/10">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-gray-400 mb-1">Mã QR</p>
                                <p className="text-white font-mono">
                                  {ticket.qrCode}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-400 mb-1">Ngày đặt</p>
                                <p className="text-white">
                                  {ticket.purchaseDate}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-12 text-center">
                  <Ticket className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">
                    Người dùng chưa đặt vé nào
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
