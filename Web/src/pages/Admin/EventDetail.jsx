import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Calendar,
  Ticket,
  Clock,
  Settings,
  Image as ImageIcon,
  Edit2,
  Trash2,
} from "lucide-react";
import { getCurrentUser } from "../../services/authService";
import { eventService } from "../../services/eventService";
import {
  getSessionsByEvent,
  createSession,
  updateSession,
  deleteSession,
  getTicketTypesByEvent,
  createTicketType,
  updateTicketType,
  adjustTicketTypeQuantity,
  deleteTicketType,
} from "../../services/adminService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import SessionFormModal from "../../components/admin/SessionFormModal";
import TicketTypeFormModal from "../../components/admin/TicketTypeFormModal";
import { APP_CONFIG } from "../../utils/constants";

const EventDetail = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [event, setEvent] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isTicketTypeModalOpen, setIsTicketTypeModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [editingTicketType, setEditingTicketType] = useState(null);

  useEffect(() => {
    // Check admin permission
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== "admin") {
      navigate("/");
      return;
    }
  }, [navigate]);

  // Fetch event data
  useEffect(() => {
    if (eventId) {
      fetchEventData();
    }
  }, [eventId]);

  // Fetch sessions and ticket types when event is loaded
  useEffect(() => {
    if (eventId && event) {
      // Load both sessions and ticket types immediately when event is loaded
      fetchSessions();
      fetchTicketTypes();
    }
  }, [event, eventId]);

  // Also fetch when tab is active (for refresh)
  useEffect(() => {
    if (activeTab === "sessions" && eventId) {
      fetchSessions();
    }
  }, [activeTab, eventId]);

  useEffect(() => {
    if (activeTab === "ticket-types" && eventId) {
      fetchTicketTypes();
    }
  }, [activeTab, eventId]);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await eventService.getEventDetail(eventId);
      // Handle different response formats
      if (response) {
        if (response.status && response.status !== "100") {
          throw new Error(response?.description || "Không thể tải thông tin sự kiện!");
        }
        if (response.data) {
          setEvent(response.data);
        } else if (response.eventId || response.id) {
          setEvent(response);
        }
      }
    } catch (err) {
      console.error("Error fetching event:", err);
      setError(err.message || "Không thể tải thông tin sự kiện!");
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const data = await getSessionsByEvent(eventId);
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching sessions:", err);
      setSessions([]);
    }
  };

  const fetchTicketTypes = async () => {
    try {
      const data = await getTicketTypesByEvent(eventId);
      setTicketTypes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching ticket types:", err);
      setTicketTypes([]);
    }
  };

  const handleSessionSave = async (formData) => {
    try {
      if (editingSession) {
        await updateSession(editingSession.sessionId || editingSession.id, formData);
      } else {
        await createSession(eventId, formData);
      }
      await fetchSessions();
      setIsSessionModalOpen(false);
      setEditingSession(null);
    } catch (err) {
      console.error("Error saving session:", err);
      throw err;
    }
  };

  const handleTicketTypeSave = async (formData) => {
    try {
      if (editingTicketType) {
        await updateTicketType(editingTicketType.ticketTypeId || editingTicketType.id, formData);
      } else {
        await createTicketType({ ...formData, eventId });
      }
      await fetchTicketTypes();
      setIsTicketTypeModalOpen(false);
      setEditingTicketType(null);
    } catch (err) {
      console.error("Error saving ticket type:", err);
      throw err;
    }
  };

  const handleTicketTypeAdjustQuantity = async (ticketTypeId, quantityChange) => {
    try {
      await adjustTicketTypeQuantity(ticketTypeId, quantityChange);
      await fetchTicketTypes();
    } catch (err) {
      console.error("Error adjusting quantity:", err);
      throw err;
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa buổi diễn này?")) {
      return;
    }
    try {
      await deleteSession(sessionId);
      await fetchSessions();
    } catch (err) {
      console.error("Error deleting session:", err);
      alert(err.message || "Không thể xóa buổi diễn!");
    }
  };

  const handleDeleteTicketType = async (ticketTypeId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa loại vé này?")) {
      return;
    }
    try {
      await deleteTicketType(ticketTypeId);
      await fetchTicketTypes();
    } catch (err) {
      console.error("Error deleting ticket type:", err);
      alert(err.message || "Không thể xóa loại vé!");
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "—";
    try {
      const date = new Date(dateString);
      return date.toLocaleString("vi-VN");
    } catch {
      return dateString;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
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

  const buildImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }
    return `${APP_CONFIG.API_BASE_URL}${imagePath}`;
  };

  if (loading && !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        <AdminSidebar />
        <div className="ml-64 p-8">
          <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <p className="text-red-400 font-medium">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <AdminSidebar />

      <div className="ml-64">
        <AdminHeader
          title={event?.title || "Chi tiết sự kiện"}
          subtitle={`ID: ${eventId}`}
          showStatus={false}
        >
          <button
            onClick={() => navigate("/admin/events")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </button>
        </AdminHeader>

        <div className="p-8">
          {/* Tabs */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl mb-6">
            <div className="flex border-b border-white/10">
              <button
                onClick={() => setActiveTab("overview")}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === "overview"
                    ? "text-green-400 border-b-2 border-green-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Tổng quan
                </div>
              </button>
              <button
                onClick={() => setActiveTab("sessions")}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === "sessions"
                    ? "text-green-400 border-b-2 border-green-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Buổi diễn ({sessions.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab("ticket-types")}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === "ticket-types"
                    ? "text-green-400 border-b-2 border-green-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Ticket className="w-4 h-4" />
                  Loại vé ({ticketTypes.length})
                </div>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-6">
            {activeTab === "overview" && event && (
              <div className="space-y-6">
                {/* Event Image */}
                {event.mainImageUrl || event.image ? (
                  <div className="w-full mb-6">
                    <div className="relative w-full h-64 md:h-96 rounded-xl overflow-hidden border border-white/10 bg-gray-900">
                      <img
                        src={buildImageUrl(event.mainImageUrl || event.image)}
                        alt={event.title || "Event"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "https://via.placeholder.com/800x400/1a1a1a/666?text=No+Image";
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-64 md:h-96 rounded-xl border border-white/10 bg-gray-900 flex items-center justify-center">
                    <div className="text-center">
                      <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-2" />
                      <p className="text-gray-500">Chưa có hình ảnh</p>
                    </div>
                  </div>
                )}

                {/* Main Info Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column - Basic Info */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Basic Information Card */}
                    <div className="bg-gray-900/50 border border-white/10 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-emerald-400" />
                        Thông tin cơ bản
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Tiêu đề sự kiện</p>
                          <p className="text-white font-semibold text-lg">{event.title || "—"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Mô tả</p>
                          <p className="text-white leading-relaxed whitespace-pre-wrap">{event.description || "—"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Trạng thái</p>
                          <span className={`inline-block px-4 py-2 text-sm font-medium rounded-lg ${getStatusClasses(event.status)}`}>
                            {getStatusLabel(event.status)}
                          </span>
                        </div>
                        {event.confirmationMessage && (
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Thông báo xác nhận</p>
                            <p className="text-white">{event.confirmationMessage}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Related Information Card */}
                    <div className="bg-gray-900/50 border border-white/10 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Settings className="w-5 h-5 text-blue-400" />
                        Thông tin liên quan
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Danh mục</p>
                          <p className="text-white font-medium">
                            {event.categoryName || event.category?.name || event.categoryId || "—"}
                          </p>
                          {event.categoryId && (
                            <p className="text-xs text-gray-500 mt-1">ID: {event.categoryId}</p>
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Địa điểm</p>
                          <p className="text-white font-medium">
                            {event.venue?.venueName || event.venue?.name || event.venueId || "—"}
                          </p>
                          {event.venue?.fullAddress && (
                            <p className="text-xs text-gray-500 mt-1">{event.venue.fullAddress}</p>
                          )}
                          {event.venueId && !event.venue?.venueName && (
                            <p className="text-xs text-gray-500 mt-1">ID: {event.venueId}</p>
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 mb-1">Người tổ chức</p>
                          <p className="text-white font-medium">
                            {event.organizer?.organizerName || event.organizer?.name || event.organizerId || "—"}
                          </p>
                          {event.organizerId && !event.organizer?.organizerName && (
                            <p className="text-xs text-gray-500 mt-1">ID: {event.organizerId}</p>
                          )}
                        </div>
                        {event.featured !== undefined && (
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Nổi bật</p>
                            <span className={`inline-block px-3 py-1 text-xs font-medium rounded-lg ${
                              event.featured 
                                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                                : "bg-gray-500/10 text-gray-400 border border-gray-500/30"
                            }`}>
                              {event.featured ? "Có" : "Không"}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Metadata */}
                  <div className="space-y-6">
                    {/* Timestamps Card */}
                    <div className="bg-gray-900/50 border border-white/10 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-purple-400" />
                        Thời gian
                      </h3>
                      <div className="space-y-3">
                        {event.createdAt && (
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Ngày tạo</p>
                            <p className="text-white text-sm">{formatDateTime(event.createdAt)}</p>
                          </div>
                        )}
                        {event.updatedAt && (
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Cập nhật lần cuối</p>
                            <p className="text-white text-sm">{formatDateTime(event.updatedAt)}</p>
                          </div>
                        )}
                        {event.publishedAt && (
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Ngày xuất bản</p>
                            <p className="text-white text-sm">{formatDateTime(event.publishedAt)}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Event ID Card */}
                    <div className="bg-gray-900/50 border border-white/10 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Thông tin kỹ thuật</h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-400 mb-1">Event ID</p>
                          <p className="text-white text-sm font-mono break-all">{eventId}</p>
                        </div>
                        {event.id && event.id !== eventId && (
                          <div>
                            <p className="text-xs text-gray-400 mb-1">Internal ID</p>
                            <p className="text-white text-sm font-mono break-all">{event.id}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cancellation Info */}
                    {event.cancellationReason && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6">
                        <h3 className="text-lg font-bold text-red-300 mb-2">Lý do hủy</h3>
                        <p className="text-red-200 text-sm">{event.cancellationReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "sessions" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Quản lý buổi diễn</h3>
                  <button
                    onClick={() => {
                      setEditingSession(null);
                      setIsSessionModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg transition-all font-medium"
                  >
                    <Clock className="w-4 h-4" />
                    Thêm buổi diễn
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Tên buổi diễn</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Bắt đầu</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Kết thúc</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {sessions.map((session) => (
                        <tr key={session.sessionId || session.id} className="hover:bg-white/5">
                          <td className="px-4 py-3 text-white">{session.sessionName}</td>
                          <td className="px-4 py-3 text-gray-300 text-sm">{formatDateTime(session.startDatetime)}</td>
                          <td className="px-4 py-3 text-gray-300 text-sm">{formatDateTime(session.endDatetime)}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingSession(session);
                                  setIsSessionModalOpen(true);
                                }}
                                className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                title="Sửa"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSession(session.sessionId || session.id)}
                                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {sessions.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      Chưa có buổi diễn nào
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "ticket-types" && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Quản lý loại vé</h3>
                  <button
                    onClick={() => {
                      setEditingTicketType(null);
                      setIsTicketTypeModalOpen(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg transition-all font-medium"
                  >
                    <Ticket className="w-4 h-4" />
                    Thêm loại vé
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Tên loại vé</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Giá</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Số lượng</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {ticketTypes.map((ticketType) => (
                        <tr key={ticketType.ticketTypeId || ticketType.id} className="hover:bg-white/5">
                          <td className="px-4 py-3 text-white">{ticketType.name}</td>
                          <td className="px-4 py-3 text-green-400 font-semibold">{formatCurrency(ticketType.price || 0)}</td>
                          <td className="px-4 py-3 text-gray-300">{ticketType.quantity || 0}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingTicketType(ticketType);
                                  setIsTicketTypeModalOpen(true);
                                }}
                                className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                title="Sửa"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteTicketType(ticketType.ticketTypeId || ticketType.id)}
                                className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {ticketTypes.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      Chưa có loại vé nào
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Session Modal */}
      <SessionFormModal
        isOpen={isSessionModalOpen}
        onClose={() => {
          setIsSessionModalOpen(false);
          setEditingSession(null);
        }}
        onSave={handleSessionSave}
        session={editingSession}
        eventId={eventId}
      />

      {/* Ticket Type Modal */}
      <TicketTypeFormModal
        isOpen={isTicketTypeModalOpen}
        onClose={() => {
          setIsTicketTypeModalOpen(false);
          setEditingTicketType(null);
        }}
        onSave={handleTicketTypeSave}
        ticketType={editingTicketType}
        onAdjustQuantity={handleTicketTypeAdjustQuantity}
      />
    </div>
  );
};

export default EventDetail;


