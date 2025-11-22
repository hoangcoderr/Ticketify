import React, { useState, useEffect, useMemo } from "react";  
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  Search,
  Edit2,
  Trash2,
  Eye,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  MOCK_EVENTS,
  CATEGORIES,
  LOCATIONS,
  PROVINCE_TO_LOCATION_ID,
} from "../../mock/mockData";
import { getCurrentUser } from "../../services/authService";
import { getAllEvents, deleteEvent, updateEvent, approveEvent, rejectEvent } from "../../services/adminService";
import EventFormModal from "../../components/admin/EventFormModal";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import { APP_CONFIG } from "../../utils/constants";

const LOCATION_ENTRIES = LOCATIONS.filter((loc) => loc.id !== "all");
const LOCATION_ID_LOOKUP = LOCATION_ENTRIES.reduce((acc, loc) => {
  acc[loc.id.toLowerCase()] = loc.id;
  return acc;
}, {});
const LOCATION_NAME_LOOKUP = LOCATION_ENTRIES.reduce((acc, loc) => {
  acc[loc.name.toLowerCase()] = loc.id;
  return acc;
}, {});
const PROVINCE_NAME_LOOKUP = Object.entries(PROVINCE_TO_LOCATION_ID || {}).reduce(
  (acc, [province, id]) => {
    acc[province.toLowerCase()] = id;
    return acc;
  },
  {}
);
const STATUS_PENDING = "PENDING_REVIEW";
const STATUS_DRAFT = "DRAFT";
const STATUS_PUBLISHED = "PUBLISHED";

const normalizeLocationCandidate = (candidate) => {
  if (!candidate && candidate !== 0) return null;
  const value = candidate.toString().trim();
  if (!value) return null;
  const lower = value.toLowerCase();
  if (LOCATION_ID_LOOKUP[lower]) {
    return LOCATION_ID_LOOKUP[lower];
  }
  if (LOCATION_NAME_LOOKUP[lower]) {
    return LOCATION_NAME_LOOKUP[lower];
  }
  if (PROVINCE_NAME_LOOKUP[lower]) {
    return PROVINCE_NAME_LOOKUP[lower];
  }
  return null;
};

const getEventLocationId = (event = {}) => {
  const candidates = [
    event.locationFilterId,
    event.locationCode,
    event.locationId,
    event.location?.id,
    event.location,
    event.venue?.locationCode,
    event.venue?.provinceCode,
    event.venue?.province,
    event.venue?.provinceName,
    event.venue?.city,
    event.venue?.cityName,
    event.addressProvince,
    event.addressCity,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeLocationCandidate(candidate);
    if (normalized) {
      return normalized;
    }
  }

  return "other";
};

const normalizeEventsData = (events = []) =>
  events.map((event) => ({
    ...event,
    locationFilterId: getEventLocationId(event),
  }));

const getLocationDisplayName = (event) => {
  if (!event) return "Vị trí khác";
  const { locationFilterId } = event;
  if (locationFilterId && LOCATION_ID_LOOKUP[locationFilterId.toLowerCase()]) {
    const targetId = LOCATION_ID_LOOKUP[locationFilterId.toLowerCase()];
    const locationEntry = LOCATION_ENTRIES.find((loc) => loc.id === targetId);
    if (locationEntry) return locationEntry.name;
  }
  const fallback =
    event.venue?.fullAddress ||
    event.venue?.name ||
    event.venue?.province ||
    event.location ||
    "Vị trí khác";
  return fallback;
};

const formatDateTime = (value, options = {}) => {
  if (!value) return "—";
  try {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      ...options,
    });
  } catch (error) {
    return "—";
  }
};

const getSubmissionTimestamp = (event = {}) =>
  event.submittedAt ||
  event.createdAt ||
  event.updatedAt ||
  event.createdDate ||
  event.createdTime;

const getFirstUpcomingSession = (event = {}) => {
  if (Array.isArray(event.upcomingSessions) && event.upcomingSessions.length > 0) {
    return event.upcomingSessions[0];
  }
  if (Array.isArray(event.sessions) && event.sessions.length > 0) {
    return event.sessions[0];
  }
  return null;
};

const isPendingStatus = (status) =>
  (status || "").toString().toUpperCase() === STATUS_PENDING;

const isDraftStatus = (status) => {
  const s = (status || "").toString().toUpperCase();
  return s === STATUS_DRAFT || (s !== STATUS_PENDING && s !== STATUS_PUBLISHED && s !== "REJECTED" && s !== "CANCELLED" && s !== "CANCELED");
};

const isPublishedStatus = (status) => {
  const s = (status || "").toString().toUpperCase();
  return s === STATUS_PUBLISHED;
};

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
  const [activeTab, setActiveTab] = useState("approved");
  const pageSize = 20;
  const navigate = useNavigate();
  const refreshEvents = async (pageIndex = currentPage) => {
    const response = await getAllEvents(pageIndex, pageSize);
    const normalizedEvents = normalizeEventsData(
      Array.isArray(response.events) ? response.events : []
    );
    setEvents(normalizedEvents);
    setTotalPages(response.totalPages || 0);
    setTotalElements(response.totalElements || 0);
  };

  const buildImageUrl = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      return imagePath;
    }

    const apiBase = APP_CONFIG.API_BASE_URL || "";
    const gatewayBase = apiBase.replace(/\/api\/?$/, "");

    if (imagePath.startsWith("/uploads")) {
      const eventOrigin = apiBase.includes("localhost:8000")
        ? "http://localhost:8081"
        : gatewayBase;
      return `${eventOrigin}${imagePath}`;
    }

    if (imagePath.startsWith("uploads/")) {
      const eventOrigin = apiBase.includes("localhost:8000")
        ? "http://localhost:8081"
        : gatewayBase;
      return `${eventOrigin}/${imagePath}`;
    }

    if (imagePath.startsWith("/")) {
      return `${gatewayBase}${imagePath}`;
    }

    return imagePath;
  };

  const getOrganizerName = (event = {}) =>
    event.organizer?.name ||
    event.organizerName ||
    event.creatorName ||
    event.ownerName ||
    "Không rõ";

  const getEventIdentifier = (event = {}) =>
    event.eventCode || event.eventId || event.code || event.id || "—";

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
      await refreshEvents(currentPage);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.message || "Không thể tải danh sách sự kiện!");
        // Fallback to mock data on error
        setEvents(normalizeEventsData(MOCK_EVENTS));
        setTotalPages(1);
        setTotalElements(MOCK_EVENTS.length);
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

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const normalizedCategory = selectedCategory?.toString().toLowerCase();
  const normalizedLocation = selectedLocation?.toString().toLowerCase();

  let filtered = [...events];

    // Search filter
  if (normalizedSearch) {
      filtered = filtered.filter((event) =>
      (event.title || "").toLowerCase().includes(normalizedSearch) ||
      getOrganizerName(event).toLowerCase().includes(normalizedSearch) ||
      getEventIdentifier(event).toString().toLowerCase().includes(normalizedSearch)
      );
    }

    // Category filter
  if (normalizedCategory && normalizedCategory !== "tat-ca") {
    filtered = filtered.filter((event) => {
      const candidates = [
        event.categoryId,
        event.category,
        event.categoryCode,
        event.category?.id,
      ];
      return candidates.some(
        (candidate) =>
          candidate &&
          candidate.toString().toLowerCase() === normalizedCategory
      );
    });
    }

    // Location filter
  if (normalizedLocation && normalizedLocation !== "all") {
    filtered = filtered.filter(
      (event) =>
        (event.locationFilterId || "").toLowerCase() === normalizedLocation
    );
    }

    setFilteredEvents(filtered);
  }, [events, searchTerm, selectedCategory, selectedLocation]);

  const pendingEvents = useMemo(
    () => filteredEvents.filter((event) => isPendingStatus(event.status)),
    [filteredEvents]
  );

  const draftEvents = useMemo(
    () => filteredEvents.filter((event) => isDraftStatus(event.status)),
    [filteredEvents]
  );

  const approvedEvents = useMemo(
    () => filteredEvents.filter((event) => isPublishedStatus(event.status)),
    [filteredEvents]
  );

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
      await refreshEvents();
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
      
      await refreshEvents();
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
      await refreshEvents();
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
      await refreshEvents();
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

  const renderEmptyState = (message) => (
    <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl p-12 text-center">
      <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
      <h3 className="text-lg font-semibold text-white mb-2">
        {message}
      </h3>
      <p className="text-sm text-gray-400 mb-6">
        Thử thay đổi bộ lọc hoặc tải lại trang
      </p>
    </div>
  );

  const renderPendingTable = () => {
    if (pendingEvents.length === 0) {
      return renderEmptyState("Không có sự kiện chờ duyệt");
    }

    return (
      <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-gray-900/40 text-left">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Sự kiện
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Tổ chức
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Danh mục
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Địa điểm
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Gửi lúc
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {pendingEvents.map((event) => {
                const imageUrl = buildImageUrl(event.mainImageUrl || event.image);
                const categoryLabel =
                  event.categoryName ||
                  event.categoryDisplayName ||
                  event.category?.name ||
                  event.category ||
                  "—";
                return (
                  <tr key={event.eventId || event.id} className="hover:bg-gray-900/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={event.title || "Event"}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "https://via.placeholder.com/80x80/1a1a1a/666?text=No+Image";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                              Không ảnh
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium line-clamp-2">{event.title}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Mã: {getEventIdentifier(event)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getOrganizerName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {categoryLabel}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getLocationDisplayName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {formatDateTime(getSubmissionTimestamp(event))}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleApproveEvent(event.eventId || event.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-semibold transition-colors"
                        >
                          ✓ Duyệt
                        </button>
                        <button
                          onClick={() => handleRejectEvent(event.eventId || event.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 text-xs font-semibold transition-colors"
                        >
                          ✗ Từ chối
                        </button>
                        <Link
                          to={`/admin/events/${event.eventId || event.id}`}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Xem
                        </Link>
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.eventId || event.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderDraftTable = () => {
    if (draftEvents.length === 0) {
      return renderEmptyState("Không có sự kiện nháp");
    }

    return (
      <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-gray-900/40 text-left">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Sự kiện
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Tổ chức
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Lịch gần nhất
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Địa điểm
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Phiên / Vé
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {draftEvents.map((event) => {
                const imageUrl = buildImageUrl(event.mainImageUrl || event.image);
                const session = getFirstUpcomingSession(event);
                const scheduleLabel = session
                  ? `${formatDateTime(session.startDatetime)}`
                  : formatDateTime(event.startDate || event.publishedAt);
                const sessionCount = event.sessionsCount ?? event.sessions?.length ?? 0;
                const ticketsSold =
                  event.ticketsSold ??
                  event.totalTicketsSold ??
                  event.statistics?.ticketsSold;
                const totalTickets =
                  event.totalTickets ??
                  event.capacity ??
                  event.statistics?.totalTickets;
                const totalRevenue =
                  event.totalRevenue ?? event.statistics?.totalRevenue;

                return (
                  <tr key={event.eventId || event.id} className="hover:bg-gray-900/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={event.title || "Event"}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "https://via.placeholder.com/80x80/1a1a1a/666?text=No+Image";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                              Không ảnh
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium line-clamp-2">{event.title}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Mã: {getEventIdentifier(event)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getOrganizerName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {scheduleLabel}
                      {session?.venueName && (
                        <div className="text-xs text-gray-500">{session.venueName}</div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getLocationDisplayName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      <div>{sessionCount} phiên</div>
                      {ticketsSold !== undefined && (
                        <div className="text-xs text-gray-400">
                          {ticketsSold}
                          {totalTickets ? ` / ${totalTickets}` : ""} vé
                        </div>
                      )}
                      {typeof totalRevenue === "number" && (
                        <div className="text-xs text-emerald-300">
                          {formatCurrency(totalRevenue)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${getStatusClasses(event.status)}`}
                      >
                        {getStatusLabel(event.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/admin/events/${event.eventId || event.id}`}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Quản lý
                        </Link>
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.eventId || event.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderApprovedTable = () => {
    if (approvedEvents.length === 0) {
      return renderEmptyState("Không có sự kiện đã duyệt");
    }

    return (
      <div className="bg-gray-800/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-gray-900/40 text-left">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Sự kiện
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Tổ chức
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Lịch gần nhất
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Địa điểm
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Phiên / Vé
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {approvedEvents.map((event) => {
                const imageUrl = buildImageUrl(event.mainImageUrl || event.image);
                const session = getFirstUpcomingSession(event);
                const scheduleLabel = session
                  ? `${formatDateTime(session.startDatetime)}`
                  : formatDateTime(event.startDate || event.publishedAt);
                const sessionCount = event.sessionsCount ?? event.sessions?.length ?? 0;
                const ticketsSold =
                  event.ticketsSold ??
                  event.totalTicketsSold ??
                  event.statistics?.ticketsSold;
                const totalTickets =
                  event.totalTickets ??
                  event.capacity ??
                  event.statistics?.totalTickets;
                const totalRevenue =
                  event.totalRevenue ?? event.statistics?.totalRevenue;

                return (
                  <tr key={event.eventId || event.id} className="hover:bg-gray-900/30 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={event.title || "Event"}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = "https://via.placeholder.com/80x80/1a1a1a/666?text=No+Image";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                              Không ảnh
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium line-clamp-2">{event.title}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Mã: {getEventIdentifier(event)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getOrganizerName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {scheduleLabel}
                      {session?.venueName && (
                        <div className="text-xs text-gray-500">{session.venueName}</div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      {getLocationDisplayName(event)}
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-300">
                      <div>{sessionCount} phiên</div>
                      {ticketsSold !== undefined && (
                        <div className="text-xs text-gray-400">
                          {ticketsSold}
                          {totalTickets ? ` / ${totalTickets}` : ""} vé
                        </div>
                      )}
                      {typeof totalRevenue === "number" && (
                        <div className="text-xs text-emerald-300">
                          {formatCurrency(totalRevenue)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${getStatusClasses(event.status)}`}
                      >
                        {getStatusLabel(event.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/admin/events/${event.eventId || event.id}`}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 text-xs font-semibold transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          Quản lý
                        </Link>
                        <button
                          onClick={() => handleEditEvent(event)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs font-semibold transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          Sửa
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.eventId || event.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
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
          subtitle={`Tổng cộng ${filteredEvents.length} sự kiện · Chờ duyệt ${pendingEvents.length}`}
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

          {/* Tabs */}
          {!loading && (
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                { id: "approved", label: `Đã duyệt (${approvedEvents.length})` },
                { id: "pending", label: `Chờ duyệt (${pendingEvents.length})` },
                { id: "draft", label: `Nháp (${draftEvents.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? "bg-green-500/20 border border-green-500/40 text-green-300"
                      : "bg-gray-900/40 border border-white/10 text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* Tables */}
          {!loading && (
            <>
              {activeTab === "pending" 
                ? renderPendingTable() 
                : activeTab === "draft"
                ? renderDraftTable()
                : renderApprovedTable()}
            </>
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
