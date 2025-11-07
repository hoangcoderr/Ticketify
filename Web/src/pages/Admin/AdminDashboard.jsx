import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Ticket,
  DollarSign,
  Eye,
} from "lucide-react";
import { MOCK_USERS } from "../../mock/userMockData";
import { MOCK_EVENTS } from "../../mock/mockData";
import { getCurrentUser } from "../../services/authService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    totalTickets: 0,
    totalRevenue: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check admin permission
    const user = getCurrentUser();
    setCurrentUser(user);

    if (!user || user.role !== "admin") {
      navigate("/");
      return;
    }

    // Calculate statistics
    const totalUsers = MOCK_USERS.length;
    const totalEvents = MOCK_EVENTS.length;

    let totalTickets = 0;
    let totalRevenue = 0;
    const allBookings = [];

    MOCK_USERS.forEach((user) => {
      if (user.tickets && user.tickets.length > 0) {
        user.tickets.forEach((ticket) => {
          totalTickets += ticket.quantity;
          totalRevenue += ticket.totalPrice;
          allBookings.push({
            ...ticket,
            userEmail: user.email,
            userId: user.id,
          });
        });
      }
    });

    // Sort bookings by purchaseDate (most recent first)
    allBookings.sort((a, b) => {
      const dateA = new Date(a.purchaseDate.split("-").reverse().join("-"));
      const dateB = new Date(b.purchaseDate.split("-").reverse().join("-"));
      return dateB - dateA;
    });

    setStats({
      totalUsers,
      totalEvents,
      totalTickets,
      totalRevenue,
    });

    setRecentBookings(allBookings.slice(0, 10));
  }, [navigate]);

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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const statCards = [
    {
      title: "Tổng người dùng",
      value: stats.totalUsers,
      icon: Users,
      color: "from-blue-500 to-blue-600",
      link: "/admin/users",
    },
    {
      title: "Tổng sự kiện",
      value: stats.totalEvents,
      icon: Calendar,
      color: "from-green-500 to-emerald-600",
      link: "/admin/events",
    },
    {
      title: "Vé đã bán",
      value: stats.totalTickets,
      icon: Ticket,
      color: "from-purple-500 to-purple-600",
      link: "/admin/bookings",
    },
    {
      title: "Tổng doanh thu",
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      color: "from-orange-500 to-orange-600",
      link: "/admin/revenue",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="ml-64">
        {/* Header */}
        <AdminHeader
          title="Dashboard"
          subtitle={`Chào mừng trở lại, ${currentUser?.email}`}
          showStatus={true}
        />

        {/* Content */}
        <div className="p-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((card, index) => (
              <Link
                key={index}
                to={card.link}
                className="relative overflow-hidden bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-all group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">{card.title}</p>
                    <p className="text-2xl font-bold text-white">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`p-3 bg-gradient-to-br ${card.color} rounded-lg`}
                  >
                    <card.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ))}
          </div>

          {/* Recent Bookings */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10">
              <h2 className="text-lg font-bold text-white">Đặt vé gần đây</h2>
              <p className="text-sm text-gray-400 mt-1">
                {recentBookings.length} đơn đặt vé mới nhất
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Mã vé
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Sự kiện
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Người đặt
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Số lượng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Tổng tiền
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Ngày đặt
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {recentBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono text-green-400">
                          {booking.id}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={booking.eventImage}
                            alt={booking.eventTitle}
                            className="w-10 h-10 rounded object-cover"
                          />
                          <div className="max-w-xs">
                            <p className="text-sm font-medium text-white truncate">
                              {booking.eventTitle}
                            </p>
                            <p className="text-xs text-gray-400">
                              {booking.eventDate}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-300">
                          {booking.userEmail}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-white">
                          {booking.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-green-400">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-400">
                          {booking.purchaseDate}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(booking.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          to={`/admin/users/${booking.userId}`}
                          className="inline-flex items-center gap-1 text-sm text-green-400 hover:text-green-300 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Xem
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {recentBookings.length === 0 && (
                <div className="px-6 py-12 text-center">
                  <Ticket className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">
                    Chưa có đơn đặt vé nào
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

export default AdminDashboard;
