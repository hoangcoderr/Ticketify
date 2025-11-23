import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getToken, isTokenExpired } from "../../services/authService";
import { getUserByEmail, getUserById, updateUser } from "../../services/userService";
import RippleButton from "../../components/common/RippleButton";
import AccountSidebar from "../../components/common/AccountSidebar";
import { ChevronRight, Save, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

function Profile() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  // Load user data from API
  useEffect(() => {
    const loadUserData = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Check token first
        const token = getToken();
        if (!token) {
          setError("Vui lòng đăng nhập để xem thông tin!");
          setLoading(false);
          return;
        }

        // Check if token is expired
        if (isTokenExpired(token)) {
          setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
          setLoading(false);
          return;
        }
        
    const userSession = getCurrentUser();
        if (!userSession || !userSession.id) {
          setError("Vui lòng đăng nhập để xem thông tin!");
          setLoading(false);
          return;
        }

        // Try to get user by ID first, fallback to email
        let userData;
        try {
          userData = await getUserById(userSession.id);
        } catch (err) {
          // If getUserById fails, try getUserByEmail
          if (userSession.email) {
            userData = await getUserByEmail(userSession.email);
          } else {
            throw err;
          }
        }

        setCurrentUser(userData);
        setFormData({
          fullName: userData.fullName || "",
          email: userData.email || "",
          phone: userData.phone || "",
        });
      } catch (err) {
        console.error("Error loading user data:", err);
        setError(err.message || "Không thể tải thông tin người dùng!");
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser || !currentUser.userId) {
      setError("Không tìm thấy thông tin người dùng!");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess(false);

      // Prepare update data (only send changed fields)
      const updateData = {};
      if (formData.fullName !== currentUser.fullName) {
        updateData.fullName = formData.fullName;
      }
      if (formData.phone !== currentUser.phone) {
        updateData.phone = formData.phone;
      }
      // Email cannot be changed (disabled in form)

      // Check if there are any changes
      if (Object.keys(updateData).length === 0) {
        setError("Không có thay đổi nào để cập nhật!");
        setSaving(false);
        return;
      }

      // Call API to update user
      const updatedUser = await updateUser(currentUser.userId, updateData);
      
      // Update local state
      setCurrentUser(updatedUser);
      setFormData({
        fullName: updatedUser.fullName || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
      });
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error updating user:", err);
      setError(err.message || "Không thể cập nhật thông tin!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900">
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

            {/* Error Message */}
            {error && (
              <div className="mb-6 flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                <p className="text-sm text-green-400">
                  Cập nhật thông tin thành công!
                </p>
              </div>
            )}

            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center pb-6 border-b border-white/10">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white shadow-lg overflow-hidden relative">
                    {currentUser?.profilePicture ? (
                      <img 
                        src={currentUser.profilePicture} 
                        alt="Avatar" 
                        className="w-full h-full object-cover absolute inset-0"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : null}
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width="80" 
                      height="80" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      style={{ display: currentUser?.profilePicture ? 'none' : 'block' }}
                    >
                      <path d="M18 20a6 6 0 0 0-12 0"></path>
                      <circle cx="12" cy="10" r="4"></circle>
                      <circle cx="12" cy="12" r="10"></circle>
                    </svg>
                  </div>
                  <p className="text-sm text-gray-300 mt-4">
                    {currentUser?.fullName || currentUser?.email || ""}
                  </p>
                  <p className="text-xs text-green-400 capitalize">
                    {currentUser?.role || "user"}
                  </p>
                </div>

                {/* Form Fields */}
                <div className="space-y-6">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Nhập họ và tên"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-white/10 transition-all outline-none"
                    />
                  </div>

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
                    <p className="text-xs text-gray-500">
                      Email không thể thay đổi
                    </p>
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Số điện thoại
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Nhập số điện thoại (VD: 0912345678)"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 focus:bg-white/10 transition-all outline-none"
                    />
                    <p className="text-xs text-gray-500">
                      Định dạng: 0xxx xxx xxx hoặc +84xxx xxx xxx
                    </p>
                  </div>

                  {/* Account Created Date */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Ngày tạo tài khoản
                    </label>
                    <input
                      type="text"
                      value={currentUser?.createdAtFormatted || currentUser?.createdAt || ""}
                      disabled
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-4">
                  <RippleButton
                    type="submit"
                    disabled={saving}
                    className={`w-full py-3.5 font-semibold rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                      saving
                        ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                        : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white shadow-green-500/30 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98]"
                    }`}
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Lưu thay đổi</span>
                      </>
                    )}
                  </RippleButton>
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
