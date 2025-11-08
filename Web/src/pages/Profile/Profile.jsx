import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getUserFullInfo } from "../../services/authService";
import RippleButton from "../../components/common/RippleButton";
import AccountSidebar from "../../components/common/AccountSidebar";
import { ChevronRight, Camera, Save } from "lucide-react";

function Profile() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    const userSession = getCurrentUser();
    if (userSession && userSession.email) {
      const fullUserInfo = getUserFullInfo(userSession.email);
      if (fullUserInfo) {
        setCurrentUser(fullUserInfo);
        setFormData({
          email: fullUserInfo.email || "",
          password: "••••••••", // Masked password
        });
      }
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    alert("Thông tin đã được cập nhật!");
  };

  return (
    <div className="pt-20  min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900">
      {/* Breadcrumb */}
      <div className="bg-black/20 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate("/")}
              className="text-gray-400 hover:text-white transition-colors"
            >
              Trang chủ
            </button>
            <ChevronRight className="w-4 h-4 text-gray-600" />
            <span className="text-white font-medium">Thông tin tài khoản</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Reusable Sidebar */}
          <AccountSidebar />

          {/* Main Content */}
          <div className="lg:col-span-9">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-white via-green-400 to-white bg-clip-text text-transparent">
                Thông tin tài khoản
              </h1>
              <p className="text-gray-400">
                Cập nhật thông tin cá nhân của bạn
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center pb-6 border-b border-white/10">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white text-5xl font-bold shadow-lg">
                    {currentUser?.email?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <p className="text-sm text-gray-300 mt-4">
                    {currentUser?.email || ""}
                  </p>
                  <p className="text-xs text-green-400 capitalize">
                    {currentUser?.role || "user"}
                  </p>
                </div>

                {/* Form Fields */}
                <div className="space-y-6">
                  {/* Email */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      disabled
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 cursor-not-allowed"
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Mật khẩu
                    </label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      disabled
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500">
                      Liên hệ admin để thay đổi mật khẩu
                    </p>
                  </div>

                  {/* Account Created Date */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Ngày tạo tài khoản
                    </label>
                    <input
                      type="text"
                      value={currentUser?.createdAt || ""}
                      disabled
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Info Note */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                  <p className="text-sm text-gray-300">
                    <span className="font-semibold text-green-400">Lưu ý:</span>{" "}
                    Đây là tài khoản demo. Để cập nhật thông tin, vui lòng liên
                    hệ quản trị viên.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
