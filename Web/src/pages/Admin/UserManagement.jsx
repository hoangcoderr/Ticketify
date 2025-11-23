import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Search,
  Eye,
  Shield,
  Ticket,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { MOCK_USERS } from "../../mock/userMockData";
import { getCurrentUser } from "../../services/authService";
import { getAllUsers, searchUsers } from "../../services/adminService";
import { getUserById } from "../../services/userService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Check admin permission
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/");
      return;
    }
  }, [navigate]);

  // Fetch users from API
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");
        
        if (searchTerm) {
          // Search users with API
          const response = await searchUsers(searchTerm, 0, 100);
          setUsers(response.users);
        } else {
          // Get all users
          const allUsers = await getAllUsers();
          setUsers(allUsers);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
        setError(err.message || "Không thể tải danh sách người dùng!");
        // Fallback to mock data on error
        setUsers(MOCK_USERS);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [searchTerm]);

  useEffect(() => {
    // Filter users by role (client-side)
    let filtered = [...users];

    // Role filter - normalize role để so sánh
    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => {
        const normalizedRole = user.role?.replace("ROLE_", "").toLowerCase() || "user";
        return normalizedRole === roleFilter;
      });
    }

    setFilteredUsers(filtered);
  }, [users, roleFilter]);

  const getTotalTickets = (user) => {
    if (!user.tickets || user.tickets.length === 0) return 0;
    return user.tickets.reduce((total, ticket) => total + ticket.quantity, 0);
  };

  const getTotalSpent = (user) => {
    if (!user.tickets || user.tickets.length === 0) return 0;
    return user.tickets.reduce((total, ticket) => total + ticket.totalPrice, 0);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const getRoleBadge = (role) => {
    // Normalize role: ROLE_ADMIN -> admin, ROLE_USER -> user
    const normalizedRole = role?.replace("ROLE_", "").toLowerCase() || "user";
    
    if (normalizedRole === "admin") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-purple-500/10 text-purple-400">
          <Shield className="w-3 h-3" />
          Admin
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-500/10 text-gray-400">
        User
      </span>
    );
  };

  const getAvatarColor = (email) => {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="ml-64">
        {/* Header */}
        <AdminHeader
          title="Quản lý người dùng"
          subtitle={`Tổng cộng ${filteredUsers.length} người dùng`}
          showStatus={false}
        />

        {/* Content */}
        <div className="p-8">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
              <span className="ml-3 text-white">Đang tải người dùng...</span>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 mb-6 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-400 font-medium">{error}</p>
                <p className="text-red-400/70 text-sm mt-1">Đang hiển thị dữ liệu mẫu</p>
              </div>
            </div>
          )}

          {/* Filters */}
          {!loading && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm theo email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>

              {/* Role Filter */}
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
              </select>
            </div>
          </div>
          )}

          {/* Users Table */}
          {!loading && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 bg-gray-900/50">
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Người dùng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Vai trò
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Số vé đã mua
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Tổng chi tiêu
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Ngày tạo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.userId || user.id}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex items-center justify-center w-10 h-10 bg-gradient-to-br ${getAvatarColor(
                              user.email || user.userEmail || ""
                            )} rounded-full text-white font-semibold text-sm overflow-hidden relative`}
                          >
                            {user.profilePicture ? (
                              <img 
                                src={user.profilePicture} 
                                alt="Avatar" 
                                className="w-full h-full object-cover absolute inset-0"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            ) : null}
                            <svg 
                              xmlns="http://www.w3.org/2000/svg" 
                              width="24" 
                              height="24" 
                              viewBox="0 0 24 24" 
                              fill="none" 
                              stroke="currentColor" 
                              strokeWidth="2" 
                              strokeLinecap="round" 
                              strokeLinejoin="round"
                              style={{ display: user.profilePicture ? 'none' : 'block' }}
                            >
                              <path d="M18 20a6 6 0 0 0-12 0"></path>
                              <circle cx="12" cy="10" r="4"></circle>
                              <circle cx="12" cy="12" r="10"></circle>
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">
                              {user.fullName || user.email || user.userEmail || `User #${user.userId || user.id}`}
                            </p>
                            {user.phone && (
                              <p className="text-xs text-gray-400">{user.phone}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-300">{user.email || user.userEmail || "N/A"}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getRoleBadge(user.role)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Ticket className="w-4 h-4 text-green-400" />
                          <span className="text-sm font-medium text-white">
                            {getTotalTickets(user)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-green-400">
                          {formatCurrency(getTotalSpent(user))}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-400">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString("vi-VN") : "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          to={`/admin/users/${user.userId || user.id}`}
                          className="inline-flex items-center gap-1 text-sm text-green-400 hover:text-green-300 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Xem chi tiết
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <div className="px-6 py-12 text-center">
                  <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">
                    Không tìm thấy người dùng nào
                  </p>
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
