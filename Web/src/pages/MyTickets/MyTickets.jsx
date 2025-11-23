import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, getToken, isTokenExpired } from "../../services/authService";
import { getTicketsByUser } from "../../services/ticketService";
import { eventService } from "../../services/eventService";
import { getTicketType } from "../../services/adminService";
import RippleButton from "../../components/common/RippleButton";
import AccountSidebar from "../../components/common/AccountSidebar";
import MyTicketCard from "../../components/cards/ticket-card/MyTicketCard";
import ViewTicketModal from "../../components/modals/ViewTicketModal";
import { ChevronRight, Search, Filter, Ticket, Loader2, AlertCircle } from "lucide-react";
import { APP_CONFIG } from "../../utils/constants";

function MyTickets() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    pageSize: 10,
    hasNext: false,
    hasPrevious: false,
  });

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async (page = 0) => {
    try {
    setLoading(true);
      setError("");

      // Check token first
      const token = getToken();
      if (!token) {
        setError("Vui lòng đăng nhập để xem vé của bạn!");
        setLoading(false);
        return;
      }

      if (isTokenExpired(token)) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!");
        setLoading(false);
        return;
      }

    const userSession = getCurrentUser();
      if (!userSession || !userSession.id) {
        setError("Vui lòng đăng nhập để xem vé của bạn!");
        setLoading(false);
        return;
      }

      setCurrentUser(userSession);

      // Call API to get tickets
      const result = await getTicketsByUser(userSession.id, page, 10);
      console.log("[MyTickets] API result:", result);
      console.log("[MyTickets] Tickets array:", result.tickets);
      console.log("[MyTickets] Total elements:", result.totalElements);

      // Fetch additional details for each ticket (event and ticket type)
      const mappedTickets = await Promise.all(
        (result.tickets || []).map(async (ticket) => {
          let eventData = null;
          let ticketTypeData = null;
          
          // Fetch event details
          try {
            const eventResponse = await eventService.getEventDetail(ticket.eventId);
            if (eventResponse && eventResponse.data) {
              eventData = eventResponse.data;
              console.log("[MyTickets] Event data for", ticket.eventId, ":", eventData);
            }
          } catch (err) {
            console.warn("[MyTickets] Could not fetch event details for", ticket.eventId, ":", err);
          }
          
          // Fetch ticket type details
          try {
            ticketTypeData = await getTicketType(ticket.ticketTypeId);
            console.log("[MyTickets] Ticket type data for", ticket.ticketTypeId, ":", ticketTypeData);
          } catch (err) {
            console.warn("[MyTickets] Could not fetch ticket type details for", ticket.ticketTypeId, ":", err);
          }
          
          // Process event image URL
          const getImageUrl = (imagePath) => {
            if (!imagePath) return null;
            if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
              return imagePath;
            }
            const apiBase = APP_CONFIG.API_BASE_URL || "";
            if (imagePath.startsWith("/uploads")) {
              const eventOrigin = apiBase.includes("localhost:8000") 
                ? "http://localhost:8081"
                : apiBase.replace(/\/api\/?$/, "");
              return `${eventOrigin}${imagePath}`;
            }
            if (imagePath.startsWith('/')) {
              const baseUrl = apiBase.replace('/api', '');
              return `${baseUrl}${imagePath}`;
            }
            return imagePath;
          };
          
          // Process event date/time from sessions
          let eventDate = "";
          let eventTime = "";
          if (eventData && eventData.sessions && eventData.sessions.length > 0) {
            const sortedSessions = [...eventData.sessions].sort((a, b) => {
              const dateA = new Date(a.startDatetime || a.startDatetime);
              const dateB = new Date(b.startDatetime || b.startDatetime);
              return dateA - dateB;
            });
            const firstSession = sortedSessions[0];
            const lastSession = sortedSessions[sortedSessions.length - 1];
            
            if (firstSession && firstSession.startDatetime && lastSession && lastSession.endDatetime) {
              const startDate = new Date(firstSession.startDatetime);
              const endDate = new Date(lastSession.endDatetime);
              
              if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
                if (startDate.toDateString() === endDate.toDateString()) {
                  eventDate = startDate.toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  });
                } else {
                  eventDate = `${startDate.toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })} - ${endDate.toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}`;
                }
                
                eventTime = `${startDate.toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })} - ${endDate.toLocaleTimeString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}`;
              }
            }
          }
          
          // Get ticket price
          let ticketPrice = 0;
          if (ticketTypeData && ticketTypeData.price) {
            ticketPrice = typeof ticketTypeData.price === 'number' 
              ? ticketTypeData.price 
              : parseFloat(ticketTypeData.price);
          }
          
          return {
            id: ticket.id,
            eventId: ticket.eventId,
            sessionId: ticket.sessionId,
            ticketTypeId: ticket.ticketTypeId,
            orderId: ticket.orderId,
            eventTitle: eventData?.title || `Event ${ticket.eventId}`,
            eventDate: eventDate || (ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString("vi-VN") : ""),
            eventTime: eventTime || (ticket.createdAt ? new Date(ticket.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : ""),
            eventLocation: eventData?.venue?.fullAddress || eventData?.venue?.name || "N/A",
            eventImage: getImageUrl(eventData?.mainImageUrl) || getImageUrl(eventData?.images?.[0]?.imageUrl) || "/placeholder-event.jpg",
            ticketCategory: ticketTypeData?.ticketName || ticketTypeData?.name || "Standard",
            quantity: 1,
            totalPrice: ticketPrice || 0,
            status: mapTicketStatus(ticket.status),
            qrCodeUrl: ticket.qrCodeUrl,
            createdAt: ticket.createdAt,
            updatedAt: ticket.updatedAt,
          };
        })
      );

      setTickets(mappedTickets);
      setPagination({
        currentPage: result.currentPage,
        totalPages: result.totalPages,
        totalElements: result.totalElements,
        pageSize: result.pageSize,
        hasNext: result.hasNext,
        hasPrevious: result.hasPrevious,
      });
    } catch (err) {
      console.error("Error loading tickets:", err);
      setError(err.message || "Không thể tải danh sách vé!");
    } finally {
    setLoading(false);
    }
  };

  // Map backend TicketStatus to frontend status
  const mapTicketStatus = (status) => {
    if (!status) return "sold";
    const statusStr = String(status).toUpperCase();
    switch (statusStr) {
      case "SOLD":
        return "sold";
      case "USED":
        return "used";
      case "CANCELLED":
        return "cancelled";
      case "REFUNDED":
        return "refunded";
      default:
        return "sold";
    }
  };

  const filterTickets = () => {
    let filtered = tickets;

    // Filter by status
    if (activeTab !== "all") {
      filtered = filtered.filter((ticket) => ticket.status === activeTab);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter((ticket) =>
        ticket.eventTitle.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const getStatusText = (status) => {
    const statusMap = {
      sold: "Đã bán",
      used: "Đã sử dụng",
      cancelled: "Đã hủy",
      refunded: "Đã hoàn tiền",
    };
    return statusMap[status] || status;
  };

  const handleDownloadTicket = async (ticket) => {
    try {
      const { getTicketQrCode, generateTicketQrCode } = await import("../../services/ticketService");
      let ticketInfo;
      
      // Try to fetch QR code, if not exists, generate it
      try {
        ticketInfo = await getTicketQrCode(ticket.id, true);
        console.log("[MyTickets] Fetched QR code:", ticketInfo);
      } catch (fetchError) {
        console.log("[MyTickets] QR code not found, generating...", fetchError);
        ticketInfo = await generateTicketQrCode(ticket.id, true);
        console.log("[MyTickets] Generated QR code:", ticketInfo);
      }
      
      if (!ticketInfo || !ticketInfo.qrImageBase64) {
        alert("Không có QR code để tải xuống!");
        return;
      }

      // Extract base64 string (remove data:image/png;base64, prefix if exists)
      let base64String = ticketInfo.qrImageBase64;
      if (base64String.startsWith('data:image/png;base64,')) {
        base64String = base64String.replace('data:image/png;base64,', '');
      }

      // Convert base64 to blob
      try {
        const byteCharacters = atob(base64String);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "image/png" });

        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `ticket-${ticket.id}-qr.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (blobError) {
        console.error("Error creating blob:", blobError);
        alert("Không thể tạo file tải xuống!");
      }
    } catch (err) {
      console.error("Error downloading ticket:", err);
      alert("Không thể tải xuống QR code: " + (err.message || "Lỗi không xác định"));
    }
  };

  const filteredTickets = filterTickets();

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Đang tải danh sách vé...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gradient-to-br from-gray-900 via-green-900/20 to-gray-900">
      {/* Header with Breadcrumb */}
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
            <span className="text-white font-medium">Vé của tôi</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Reusable Sidebar Component */}
          <AccountSidebar tickets={tickets} />

          {/* Main Content */}
          <div className="lg:col-span-9">
            {/* Header */}
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-white mb-2 bg-gradient-to-r from-white via-green-400 to-white bg-clip-text text-transparent">
                Vé của tôi
              </h1>
              <p className="text-gray-400">
                Quản lý và theo dõi tất cả vé sự kiện của bạn
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Search and Filter */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Tìm kiếm sự kiện..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500/50 transition-all"
                  />
                </div>
                <button className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-all">
                  <Filter className="w-5 h-5" />
                  <span className="font-medium">Lọc</span>
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-2 mb-6">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab("all")}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === "all"
                      ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Tất cả ({tickets.length})
                </button>
                <button
                  onClick={() => setActiveTab("sold")}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === "sold"
                      ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Đã bán (
                  {tickets.filter((t) => t.status === "sold").length})
                </button>
                <button
                  onClick={() => setActiveTab("used")}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === "used"
                      ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Đã sử dụng (
                  {tickets.filter((t) => t.status === "used").length})
                </button>
                <button
                  onClick={() => setActiveTab("cancelled")}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === "cancelled"
                      ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Đã hủy (
                  {tickets.filter((t) => t.status === "cancelled").length})
                </button>
                <button
                  onClick={() => setActiveTab("refunded")}
                  className={`px-6 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === "refunded"
                      ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Đã hoàn tiền (
                  {tickets.filter((t) => t.status === "refunded").length})
                </button>
              </div>
            </div>

            {/* Tickets List */}
            {filteredTickets.length > 0 ? (
              <div className="space-y-4">
                {filteredTickets.map((ticket) => (
                  <MyTicketCard
                    key={ticket.id}
                    ticket={ticket}
                    onViewTicket={() => setSelectedTicket(ticket)}
                    onDownload={() => handleDownloadTicket(ticket)}
                  />
                ))}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-6">
                    <button
                      onClick={() => fetchMyTickets(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevious}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-all"
                    >
                      Trước
                    </button>
                    <span className="px-4 py-2 text-gray-400">
                      Trang {pagination.currentPage + 1} / {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => fetchMyTickets(pagination.currentPage + 1)}
                      disabled={!pagination.hasNext}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-all"
                    >
                      Sau
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-green-600/20 to-emerald-600/20 flex items-center justify-center">
                    <Ticket className="w-12 h-12 text-green-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {searchQuery
                      ? "Không tìm thấy vé"
                      : activeTab === "all"
                      ? "Bạn chưa có vé nào"
                      : `Không có vé ${getStatusText(activeTab).toLowerCase()}`}
                  </h3>
                  <p className="text-gray-400 mb-6">
                    {searchQuery
                      ? "Thử tìm kiếm với từ khóa khác"
                      : "Khám phá các sự kiện thú vị và đặt vé ngay hôm nay!"}
                  </p>
                  {!searchQuery && (
                    <RippleButton
                      onClick={() => navigate("/")}
                      className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-semibold"
                    >
                      Khám phá sự kiện
                    </RippleButton>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Ticket Modal */}
      <ViewTicketModal
        ticket={selectedTicket}
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}

export default MyTickets;
