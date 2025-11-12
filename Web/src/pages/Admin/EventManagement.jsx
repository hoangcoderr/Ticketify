import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  Users,
  Search,
  Edit2,
  Trash2,
  Eye,
  MapPin,
  Clock,
  DollarSign,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { MOCK_EVENTS, CATEGORIES, LOCATIONS } from "../../mock/mockData";
import { getCurrentUser } from "../../services/authService";
import { getAllEvents, deleteEvent, updateEvent, approveEvent, rejectEvent } from "../../services/adminService";
import EventFormModal from "../../components/admin/EventFormModal";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import { APP_CONFIG } from "../../utils/constants";

const EventManagement = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("tat-ca");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const pageSize = 20;
  const navigate = useNavigate();

  useEffect(() => {
    // Check admin permission
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/");
      return;
    }
  }, [navigate]);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await getAllEvents(currentPage, pageSize);
        setEvents(Array.isArray(response.events) ? response.events : []);
        setTotalPages(response.totalPages || 0);
        setTotalElements(response.totalElements || 0);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.message || "Không thể tải danh sách sự kiện!");
        // Fallback to mock data on error
        setEvents(MOCK_EVENTS);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, [currentPage]);

  useEffect(() => {
    // Filter events - đảm bảo events là array
    if (!Array.isArray(events)) {
      setFilteredEvents([]);
      return;
    }

    let filtered = [...events];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((event) =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "tat-ca") {
      filtered = filtered.filter(
        (event) => event.category === selectedCategory
      );
    }

    // Location filter
    if (selectedLocation !== "all") {
      filtered = filtered.filter(
        (event) => event.locationCode === selectedLocation
      );
    }

    setFilteredEvents(filtered);
  }, [events, searchTerm, selectedCategory, selectedLocation]);

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa sự kiện này? Hành động này không thể hoàn tác!")) {
      return;
    }

    try {
      setLoading(true);
      await deleteEvent(eventId);
      // Refresh events list
      const response = await getAllEvents(currentPage, pageSize);
      setEvents(Array.isArray(response.events) ? response.events : []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Error deleting event:", err);
      alert(err.message || "Không thể xóa sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEvent = async (eventData, mainImageFile) => {
    try {
      setLoading(true);
      
      if (!editingEvent) {
        alert("Chỉ có thể chỉnh sửa sự kiện. Để tạo sự kiện mới, vui lòng sử dụng trang tạo sự kiện.");
        return;
      }
      
      // Update existing event
      const eventId = editingEvent.eventId || editingEvent.id;
      await updateEvent(eventId, eventData);
      
      // If new image is provided, add it using addEventImages
      if (mainImageFile) {
        const { addEventImages } = await import("../../services/adminService");
        await addEventImages(eventId, mainImageFile);
      }
      
      // Refresh events list
      const response = await getAllEvents(currentPage, pageSize);
      setEvents(Array.isArray(response.events) ? response.events : []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
      setIsModalOpen(false);
      setEditingEvent(null);
    } catch (err) {
      console.error("Error saving event:", err);
      alert(err.message || "Không thể lưu sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEvent = async (eventId) => {
    if (!window.confirm("Bạn có chắc muốn duyệt sự kiện này?")) {
      return;
    }
    
    try {
      setLoading(true);
      await approveEvent(eventId);
      // Refresh events list
      const response = await getAllEvents(currentPage, pageSize);
      setEvents(Array.isArray(response.events) ? response.events : []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
      alert("Đã duyệt sự kiện thành công!");
    } catch (err) {
      console.error("Error approving event:", err);
      alert(err.message || "Không thể duyệt sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  const handleRejectEvent = async (eventId) => {
    const reason = window.prompt("Nhập lý do từ chối (có thể để trống):");
    if (reason === null) return; // User cancelled
    
    try {
      setLoading(true);
      await rejectEvent(eventId, reason || undefined);
      // Refresh events list
      const response = await getAllEvents(currentPage, pageSize);
      setEvents(Array.isArray(response.events) ? response.events : []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
      alert("Đã từ chối sự kiện!");
    } catch (err) {
      console.error("Error rejecting event:", err);
      alert(err.message || "Không thể từ chối sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status) => {
    const s = (status || "").toUpperCase();
    if (s === "PUBLISHED") return "Đã xuất bản";
    if (s === "PENDING_REVIEW") return "Chờ duyệt";
    if (s === "REJECTED") return "Đã từ chối";
    if (s === "CANCELLED" || s === "CANCELED") return "Đã hủy";
    return "Nháp";
  };

  const getStatusClasses = (status) => {
    const s = (status || "").toUpperCase();
    if (s === "PUBLISHED") return "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30";
    if (s === "PENDING_REVIEW") return "bg-blue-500/10 text-blue-300 border border-blue-500/30";
    if (s === "REJECTED") return "bg-red-500/10 text-red-300 border border-red-500/30";
    if (s === "CANCELLED" || s === "CANCELED") return "bg-red-500/10 text-red-300 border border-red-500/30";
    return "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20";
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <div className="ml-64">
        {/* Header */}
        <AdminHeader
          title="Quản lý sự kiện"
          subtitle={`Tổng cộng ${filteredEvents.length} sự kiện`}
          showStatus={false}
        />

        {/* Content */}
        <div className="p-8">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
              <span className="ml-3 text-white">Đang tải sự kiện...</span>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm sự kiện..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              {/* Location Filter */}
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          )}

          {/* Events Grid */}
          {!loading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredEvents.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-400">
                Không có sự kiện nào
              </div>
            ) : filteredEvents.map((event) => {
              console.log("Rendering event:", event.id || event.eventId, "mainImageUrl:", event.mainImageUrl, "sessionsCount:", event.sessionsCount);
              return (
              <div
                key={event.eventId || event.id}
                className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-all group"
              >
                {/* Event Image */}
                <div className="relative h-48 overflow-hidden bg-gray-700">
                  {(() => {
                    let imageUrl = event.mainImageUrl || event.image;
                    console.log("Event image processing:", {
                      eventId: event.id || event.eventId,
                      mainImageUrl: event.mainImageUrl,
                      image: event.image,
                      finalUrl: imageUrl
                    });
                    
                    if (!imageUrl) {
                      return (
                        <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-500">
                          <span className="text-sm">Chưa có ảnh</span>
                        </div>
                      );
                    }
                    
                    // Process image URL - similar to EditEvent logic
                    const apiBase = APP_CONFIG.API_BASE_URL || "";
                    
                    // If imageUrl is a relative path starting with /uploads/, serve via event-service directly in dev
                    // or via gateway in production
                    if (typeof imageUrl === "string" && imageUrl.startsWith("/uploads")) {
                      // In dev mode, connect directly to event-service (port 8081)
                      // In production, use gateway
                      const eventOrigin = apiBase.includes("localhost:8000") 
                        ? "http://localhost:8081"  // Direct to event-service in dev
                        : apiBase.replace(/\/api\/?$/, ""); // Gateway in production
                      imageUrl = `${eventOrigin}${imageUrl}`;
                    } else if (typeof imageUrl === "string" && imageUrl.startsWith("uploads/")) {
                      const eventOrigin = apiBase.includes("localhost:8000") 
                        ? "http://localhost:8081"
                        : apiBase.replace(/\/api\/?$/, "");
                      imageUrl = `${eventOrigin}/${imageUrl}`;
                    }
                    
                    console.log("Final image URL:", imageUrl);
                    
                    // If already a full URL (http/https), use as is
                    return (
                      <img
                        src={imageUrl}
                        alt={event.title || "Event image"}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => {
                          console.error("Failed to load image:", imageUrl, "for event:", event.id || event.eventId);
                          e.target.src = "https://via.placeholder.com/400x300/666/fff?text=No+Image";
                        }}
                        onLoad={() => {
                          console.log("Image loaded successfully:", imageUrl);
                        }}
                      />
                    );
                  })()}
                  <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                    <span className={`px-2 py-1 text-xs font-medium rounded ${getStatusClasses(event.status)}`}>
                      {getStatusLabel(event.status)}
                    </span>
                    {event.sessionsCount !== undefined && event.sessionsCount !== null && event.sessionsCount > 0 && (
                      <span className="px-2 py-1 bg-blue-500/90 text-white text-xs font-medium rounded">
                        {event.sessionsCount} phiên
                      </span>
                    )}
                  </div>
                </div>

                {/* Event Info */}
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-green-400 transition-colors">
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                      {event.description}
                    </p>
                  )}
                  {event.categoryName && (
                    <p className="text-xs text-gray-500 mb-2">
                      Danh mục: {event.categoryName}
                    </p>
                  )}

                  <div className="space-y-2 mb-4">
                    {event.upcomingSessions && event.upcomingSessions.length > 0 && (
                      <>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {new Date(event.upcomingSessions[0].startDatetime).toLocaleDateString("vi-VN", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span>
                            {new Date(event.upcomingSessions[0].startDatetime).toLocaleTimeString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </>
                    )}
                    {event.venue && (
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span className="line-clamp-1">
                          {event.venue.fullAddress || event.venue.name || event.location || "Chưa có địa điểm"}
                        </span>
                      </div>
                    )}
                    {event.sessionsCount !== undefined && event.sessionsCount !== null && (
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Calendar className="w-4 h-4" />
                        <span>{event.sessionsCount} phiên</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-2 pt-4 border-t border-white/10">
                    {(event.status || "").toUpperCase() === "PENDING_REVIEW" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveEvent(event.eventId || event.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-500/20 text-emerald-300 text-sm font-medium rounded-lg hover:bg-emerald-500/30 transition-colors"
                        >
                          ✓ Duyệt
                        </button>
                        <button
                          onClick={() => handleRejectEvent(event.eventId || event.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 text-red-300 text-sm font-medium rounded-lg hover:bg-red-500/30 transition-colors"
                        >
                          ✗ Từ chối
                        </button>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Link
                        to={`/admin/events/${event.eventId || event.id}`}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/10 text-green-400 text-sm font-medium rounded-lg hover:bg-green-500/20 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        Quản lý
                      </Link>
                      <button
                        onClick={() => handleEditEvent(event)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/10 text-blue-400 text-sm font-medium rounded-lg hover:bg-blue-500/20 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Sửa
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(event.eventId || event.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/10 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
            })}
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredEvents.length === 0 && (
            <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">
                Không tìm thấy sự kiện
              </h3>
              <p className="text-sm text-gray-400 mb-6">
                Thử thay đổi bộ lọc
              </p>
            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
                className="px-4 py-2 bg-gray-800/50 border border-white/10 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Trang trước
              </button>
              <span className="text-white">
                Trang {currentPage + 1} / {totalPages} ({totalElements} sự kiện)
              </span>
              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
                disabled={currentPage === totalPages - 1}
                className="px-4 py-2 bg-gray-800/50 border border-white/10 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Trang sau
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Event Form Modal */}
      <EventFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveEvent}
        event={editingEvent}
      />
    </div>
  );
};

export default EventManagement;
