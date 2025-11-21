import { Link } from "react-router-dom";
import { LayoutDashboard, Calendar, Users, ArrowUpRight, Tag, PlusCircle, ClipboardList, BarChart3, Wallet } from "lucide-react";
import logo from "../../assets/logo-ticket.png";

const AdminSidebar = ({ mode = "admin" }) => {
  return (
    <aside className="fixed top-0 left-0 z-40 w-64 h-screen transition-transform bg-gray-900 border-r border-white/10">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
        <div>
          <div>
            <img src={logo} alt="Ticketbox Admin" className="w-32" />
          </div>
          <p className="text-xs text-gray-400">
            {mode === "creator" ? "Trung tâm sự kiện" : "Quản lý hệ thống"}
          </p>
        </div>
      </div>

      <nav className="px-3 py-4 space-y-1">
        {mode === "creator" ? (
          <>
            <Link
              to="/create-event?tab=create"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
            >
              <PlusCircle className="w-5 h-5" />
              Tạo sự kiện
            </Link>
            <Link
              to="/create-event?tab=events"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
            >
              <Calendar className="w-5 h-5" />
              Sự kiện của tôi
            </Link>
            <Link
              to="/create-event?tab=tickets"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
            >
              <ClipboardList className="w-5 h-5" />
              Vé & gói vé
            </Link>
            <Link
              to="/create-event?tab=revenue"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
            >
              <BarChart3 className="w-5 h-5" />
              Doanh thu
            </Link>
            <Link
              to="/create-event?tab=payouts"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
            >
              <Wallet className="w-5 h-5" />
              Lệnh rút tiền
            </Link>
          </>
        ) : (
          <>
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
          to="/admin/categories"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <Tag className="w-5 h-5" />
          Quản lý danh mục
        </Link>
        <Link
          to="/admin/payouts"
          className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-white rounded-lg"
        >
          <Wallet className="w-5 h-5" />
          Quản lý rút tiền
        </Link>
          </>
        )}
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
