import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser } from "../../services/authService";
import { User, Settings, FileText, Calendar, Ticket } from "lucide-react";

function AccountSidebar({ tickets = [] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = getCurrentUser();

  const menuItems = [
    {
      id: "profile",
      path: "/profile",
      icon: User,
      label: "Thông tin tài khoản",
      parent: "account",
    },
    {
      id: "my-tickets",
      path: "/my-tickets",
      icon: Ticket,
      label: "Vé của tôi",
    },
    {
      id: "my-events",
      path: "#",
      icon: Calendar,
      label: "Sự kiện của tôi",
    },
    {
      id: "reports",
      path: "#",
      icon: FileText,
      label: "Báo cáo",
    },
    {
      id: "settings",
      path: "#",
      icon: Settings,
      label: "Cài đặt",
    },
  ];

  const isActive = (path) => location.pathname === path;

  const stats = {
    confirmed: tickets.filter((t) => t.status === "confirmed").length,
    total: tickets.length,
  };

  return (
    <div className="lg:col-span-3">
      <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden sticky top-8">
        {/* User Info */}
        <div className="p-6 bg-gradient-to-r from-green-600/20 to-emerald-600/20 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {currentUser?.email?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 mb-1">Tài khoản của</p>
              <p className="text-white font-semibold truncate">
                {currentUser?.email || "User"}
              </p>
              <p className="text-xs text-green-400 capitalize">
                {currentUser?.role || "user"}
              </p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="p-4">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              if (active) {
                return (
                  <div
                    key={item.id}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-green-600/20 to-emerald-600/20 text-white border border-green-500/30"
                  >
                    <Icon className="w-5 h-5 text-green-400" />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-all duration-200 group"
                >
                  <Icon className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Stats - Only show on tickets page */}
        {location.pathname === "/my-tickets" && (
          <div className="p-4 border-t border-white/10">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-xl p-3 border border-green-500/20">
                <p className="text-2xl font-bold text-green-400">
                  {stats.confirmed}
                </p>
                <p className="text-xs text-gray-400 mt-1">Đã xác nhận</p>
              </div>
              <div className="bg-gradient-to-br from-green-600/10 to-emerald-600/5 rounded-xl p-3 border border-green-500/20">
                <p className="text-2xl font-bold text-green-400">
                  {stats.total}
                </p>
                <p className="text-xs text-gray-400 mt-1">Tổng vé</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AccountSidebar;
