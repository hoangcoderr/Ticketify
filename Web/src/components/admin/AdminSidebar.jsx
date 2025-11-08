import { Link } from "react-router-dom";
import { LayoutDashboard, Calendar, Users, ArrowUpRight } from "lucide-react";
import logo from "../../assets/logo-ticket.png";

const AdminSidebar = () => {
  return (
    <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform bg-gray-900 border-r border-white/10">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div>
          <div>
            <img src={logo} alt="Ticketbox Admin" className="w-32" />
          </div>
          <p className="text-xs text-gray-400">Quản lý hệ thống</p>
        </div>
      </div>

      <nav className="px-3 py-4 space-y-1">
        <Link
          to="/admin"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </Link>
        <Link
          to="/admin/events"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <Calendar className="w-5 h-5" />
          Quản lý sự kiện
        </Link>
        <Link
          to="/admin/users"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <Users className="w-5 h-5" />
          Quản lý người dùng
        </Link>
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <ArrowUpRight className="w-5 h-5" />
          Về trang chủ
        </Link>
      </nav>
    </aside>
  );
};

export default AdminSidebar;
