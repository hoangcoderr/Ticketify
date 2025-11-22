import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RippleButton from "../../components/common/RippleButton";
import { Ticket } from "lucide-react";
import EventDetailHeader from "../../components/events/EventDetailHeader";
import EventDetailsCard from "../../components/events/EventDetailsCard";
import EventTabs from "../../components/events/EventTabs";
import EventGrid from "../../components/events/EventGrid";
import TicketSelectionModal from "../../components/modals/TicketSelectionModal";
import { eventService } from "../../services/eventService";
import { APP_CONFIG } from "../../utils/constants";
import { getTicketTypesByEvent } from "../../services/adminService";
import { isAuthenticated } from "../../services/authService";

// Helper function to get full image URL
// Now simplified as all images are served from Cloudinary CDN
const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  // Cloudinary URLs and other absolute URLs can be used directly
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // For backward compatibility with old local paths (though all new images use Cloudinary)
  // This fallback can be removed once all old images are migrated
  const apiBase = APP_CONFIG.API_BASE_URL || "";
  if (imagePath.startsWith('/')) {
    const baseUrl = apiBase.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  }
  
  return imagePath;
};

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  const handleEventClick = (event) => {
    navigate(`/event/${event.id}`);
  };

  const changeToSearchPage = () => {
    navigate("/search");
    window.scrollTo(0, 0);
  };

  const handleSessionSelect = (session) => {
    setSelectedSession(session);
  };

  // Helper function to check if sale period has ended
  const isSaleEnded = (session) => {
    if (!session || !session.saleEndDatetime) return false;
    const now = new Date();
    const saleEndDate = new Date(session.saleEndDatetime);
    return now > saleEndDate;
  };

  // Helper function to check if sale has not started yet
  const isSaleNotStarted = (session) => {
    if (!session || !session.saleStartDatetime) return false;
    const now = new Date();
    const saleStartDate = new Date(session.saleStartDatetime);
    return now < saleStartDate;
  };

  // Helper function to check if sale is active (started and not ended)
  const isSaleActive = (session) => {
    if (!session) return false;
    return !isSaleNotStarted(session) && !isSaleEnded(session);
  };

  const handleBuyTicket = async () => {
    // Kiểm tra đăng nhập trước
    if (!isAuthenticated()) {
      // Lưu URL hiện tại để redirect sau khi đăng nhập
      sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
      // Dispatch event để mở modal đăng nhập
      window.dispatchEvent(new Event('showLoginModal'));
      return;
    }

    if (!selectedSession) {
      // Optionally, show a toast or message to select a session first
      console.warn("No session selected");
      return;
    }

    // Kiểm tra xem đã tới ngày mở bán chưa
    if (isSaleNotStarted(selectedSession)) {
      const saleStartDate = new Date(selectedSession.saleStartDatetime);
      const formattedDate = saleStartDate.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      alert(`Vé chưa được mở bán! Thời gian mở bán: ${formattedDate}`);
      return;
    }

    // Kiểm tra xem đã hết hạn bán vé chưa
    if (isSaleEnded(selectedSession)) {
      alert("Đã hết hạn bán vé cho phiên này!");
      return;
    }

    try {
      // Fetch ticket types for the selected session
      const ticketTypes = await getTicketTypesByEvent(event.id, selectedSession.id);

      const transformedTickets = ticketTypes.map(ticket => ({
        id: ticket.id,
        name: ticket.ticketName || ticket.name || "Vé",
        description: ticket.ticketDescription || ticket.description || "",
        price: parseFloat(ticket.price || 0),
        availableQuantity: ticket.availableQuantity || 0,
        available: (ticket.availableQuantity || 0) > 0,
        benefits: ticket.benefits || []
      }));

      // Update event state with session-specific tickets
      setEvent(prevEvent => ({ ...prevEvent, ticketCategories: transformedTickets }));
      setShowTicketModal(true);

    } catch (error) {
      console.error("Error fetching ticket types for session:", error);
      setError("Không thể tải thông tin vé cho suất diễn này.");
    }
  };

  // Fetch event detail from API
  useEffect(() => {
    // Scroll to top immediately to show loading spinner
    window.scrollTo({ top: 0, behavior: "instant" });

    // Reset loading state when ID changes
    setLoading(true);
    setEvent(null);
    setError(null);

    const fetchEventDetail = async () => {
      try {
        // Call API to get event detail
        const response = await eventService.getEventDetail(id);
        console.log("[EventDetail] API Response:", response);

        if (response && response.data) {
          const eventData = response.data;
          console.log("[EventDetail] Event Data:", eventData);

          // Determine initial price range from all tickets (optional, can be simplified)
            let minPrice = 0;
            let isFree = true; // Assume free until prices are found
            let allTicketTypes = []; // Define here for later use
            try {
                allTicketTypes = await getTicketTypesByEvent(id);
                if (allTicketTypes && allTicketTypes.length > 0) {
                    const prices = allTicketTypes
                        .map(t => parseFloat(t.price))
                        .filter(p => !isNaN(p) && p > 0);

                    if (prices.length > 0) {
                        minPrice = Math.min(...prices);
                        isFree = false;
                    }
                }
            } catch (priceError) {
                console.warn("[EventDetail] Could not pre-fetch ticket prices:", priceError);
            }

          // Process sessions for date/time
          const sessions = eventData.sessions || [];
          console.log("[EventDetail] Sessions:", sessions);
          console.log("[EventDetail] Sessions length:", sessions.length);

          let dateStr = "";
          let timeStr = "";

          if (sessions && sessions.length > 0) {
            try {
              // Sort sessions by startDatetime
              const sortedSessions = [...sessions].sort((a, b) => {
                const dateA = new Date(a.startDatetime || a.startDatetime);
                const dateB = new Date(b.startDatetime || b.startDatetime);
                return dateA - dateB;
              });

              console.log("[EventDetail] Sorted sessions:", sortedSessions);

              const firstSession = sortedSessions[0];
              const lastSession = sortedSessions[sortedSessions.length - 1];

              console.log("[EventDetail] First session:", firstSession);
              console.log("[EventDetail] Last session:", lastSession);

              if (firstSession && firstSession.startDatetime && lastSession && lastSession.endDatetime) {
                // Date: from first session start date to last session end date
                const startDate = new Date(firstSession.startDatetime);
                const endDate = new Date(lastSession.endDatetime);

                console.log("[EventDetail] Start date:", startDate);
                console.log("[EventDetail] End date:", endDate);

                // Check if dates are valid
                if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
                  if (startDate.toDateString() === endDate.toDateString()) {
                    // Same day
                    dateStr = startDate.toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    });
                  } else {
                    // Different days
                    dateStr = `${startDate.toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })} - ${endDate.toLocaleDateString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}`;
                  }

                  // Time: from first session start time to last session end time
                  timeStr = `${startDate.toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })} - ${endDate.toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}`;

                  console.log("[EventDetail] Date string:", dateStr);
                  console.log("[EventDetail] Time string:", timeStr);
                } else {
                  console.warn("[EventDetail] Invalid dates:", startDate, endDate);
                }
              } else {
                console.warn("[EventDetail] Missing datetime in sessions");
              }
            } catch (dateError) {
              console.error("[EventDetail] Error processing dates:", dateError);
            }
          } else {
            console.warn("[EventDetail] No sessions found");
          }

          // Transform ticket types to ticketCategories format
          const ticketCategories = allTicketTypes.map(ticket => {
            const price = ticket.price;
            const priceNum = price != null
                ? (typeof price === 'number' ? price : parseFloat(price))
                : 0;

            return {
              id: ticket.id,
              name: ticket.ticketName || ticket.name || "Vé",
              description: ticket.ticketDescription || ticket.description || "",
              price: isNaN(priceNum) ? 0 : priceNum,
              available: (ticket.availableQuantity || 0) > 0,
              benefits: ticket.benefits || []
            };
          });

          const transformedEvent = {
            id: eventData.id,
            title: eventData.title,
            description: eventData.description || "",
            subtitle: "", // Not in API response
            category: eventData.category?.name || eventData.categoryId || "",
            categoryId: eventData.category?.id || eventData.categoryId,
            categoryName: eventData.category?.name || "",
            venue: eventData.venue,
            organizer: eventData.organizer,
            location: eventData.venue?.fullAddress || eventData.venue?.name || "",
            image: getImageUrl(eventData.mainImageUrl) || "/placeholder-event.jpg",
            mainImageUrl: eventData.mainImageUrl,
            price: minPrice,
            isFree: isFree,
            status: eventData.status,
            sessions: eventData.sessions || [],
            images: eventData.images || [],
            ticketCategories: [], // Initially empty, fetched on session selection
            sponsors: [], // Not in API response
            date: dateStr,
            time: timeStr,
            createdAt: eventData.createdAt,
            updatedAt: eventData.updatedAt,
            publishedAt: eventData.publishedAt,
          };

          setEvent(transformedEvent);
          // Auto-select the first session if it exists
          if (transformedEvent.sessions.length > 0) {
            const sortedSessions = [...transformedEvent.sessions].sort((a, b) => new Date(a.startDatetime) - new Date(b.startDatetime));
            setSelectedSession(sortedSessions[0]);
          }

          // Get recommended events from API (exclude current event)
          try {
            const randomEvents = await eventService.getRandomEvents(id, 8);
            
            if (Array.isArray(randomEvents) && randomEvents.length > 0) {
              setRecommendedEvents(randomEvents);
            } else {
              setRecommendedEvents([]);
            }
          } catch (err) {
            console.error("Error fetching recommended events:", err);
            setRecommendedEvents([]);
          }
        } else {
          console.warn("[EventDetail] No data in response:", response);
          setEvent(null);
          setError("Sự kiện không tồn tại");
        }
      } catch (error) {
        console.error("Error fetching event detail:", error);
        setError(error.message || error.response?.data?.description || "Không thể tải thông tin sự kiện");
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEventDetail();
    }
  }, [id]);

  if (loading) {
    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center font-['Inter',sans-serif]">
          <div className="w-16 h-16 mb-4 border-4 border-gray-800 rounded-full border-t-green-500 animate-spin"></div>
          <p className="text-lg text-gray-500">Đang tải thông tin sự kiện...</p>
        </div>
    );
  }

  if (!loading && !event) {
    return (
        <div className="pt-20 min-h-screen bg-black flex flex-col items-center justify-center p-8 font-['Inter',sans-serif]">
          <div className="space-y-6 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-red-500/10">
              <Ticket className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-3xl font-bold text-white">
              Sự kiện không tồn tại
            </h2>
            <p className="text-gray-400">
              {error || "Rất tiếc, chúng tôi không tìm thấy sự kiện bạn đang tìm kiếm."}
            </p>
            <RippleButton
                onClick={() => navigate("/")}
                className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white transition-all duration-300 shadow-lg bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30"
            >
              Quay lại trang chủ
            </RippleButton>
          </div>
        </div>
    );
  }

  return (
      <>
        <div className="relative z-10 pt-20 min-h-screen font-['Inter',sans-serif]">
          {/* Hero Section with Header */}
          <div className="relative border-b bg-black/60 border-gray-800/30 backdrop-blur-md">
            <div className="px-4 py-6 mx-auto max-w-7xl sm:px-6 lg:px-8">
              {/* Header Actions */}
              <EventDetailHeader />

              {/* Main Content Grid */}
              <div className="grid lg:grid-cols-[1fr,2fr] gap-6">
                {/* Left - Poster & CTA */}
                <div className="space-y-4 lg:sticky lg:top-6">
                  {/* Poster */}
                  <div className="relative group">
                    <div className="aspect-[3/4] rounded-xl overflow-hidden border border-gray-800/40 shadow-2xl shadow-black/60">
                      <img
                          src={event.image || event.mainImageUrl || "/placeholder-event.jpg"}
                          alt={event.title}
                          className="object-cover w-full h-full transition-transform duration-500 transform group-hover:scale-105"
                          onError={(e) => {
                            console.error("[EventDetail] Image load error:", e.target.src);
                            e.target.src = "/placeholder-event.jpg";
                          }}
                      />
                      <div className="absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/80 via-transparent to-transparent group-hover:opacity-100"></div>
                    </div>
                  </div>

                  {/* CTA Card */}
                  <div className="p-4 border shadow-lg bg-black/70 backdrop-blur-md border-green-500/30 rounded-xl shadow-green-500/10">
                    <div className="flex items-end justify-between mb-4">
                      <div>
                        <p className="mb-1 text-xs text-gray-400">
                          {event.isFree ? "Giá vé" : "Giá vé từ"}
                        </p>
                        <p className="text-2xl font-bold text-green-500">
                          {event.isFree ? "Miễn phí" : `${event.price.toLocaleString('vi-VN')}₫`}
                        </p>
                      </div>
                    </div>
                    <RippleButton
                        className={`w-full py-3.5 text-white font-bold rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                            !selectedSession || isSaleEnded(selectedSession) || isSaleNotStarted(selectedSession)
                                ? 'bg-gray-600 cursor-not-allowed'
                                : 'bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 shadow-green-500/30 hover:shadow-green-500/50'
                        }`}
                        onClick={handleBuyTicket}
                        disabled={!selectedSession || isSaleEnded(selectedSession) || isSaleNotStarted(selectedSession)}
                    >
                      <Ticket className="w-5 h-5" />
                      {!selectedSession 
                        ? 'Chọn suất diễn' 
                        : isSaleNotStarted(selectedSession)
                        ? 'Chưa mở bán'
                        : isSaleEnded(selectedSession)
                        ? 'Hết hạn bán vé'
                        : 'Mua vé ngay'}
                    </RippleButton>
                  </div>
                </div>

                {/* Right - Event Details */}
                <EventDetailsCard
                    event={event}
                    onBuyTicket={handleBuyTicket}
                    selectedSession={selectedSession}
                    onSessionSelect={handleSessionSelect}
                />
              </div>
            </div>
          </div>

          {/* Tabs Section */}
          <EventTabs event={event} onBuyTicket={handleBuyTicket} />

          {/* Recommended Events */}
          <EventGrid
              title="Có thể bạn cũng thích"
              events={recommendedEvents}
              onEventClick={handleEventClick}
              showViewAll={true}
              onViewAllClick={changeToSearchPage}
          />

          {/* Ticket Selection Modal */}
          <TicketSelectionModal
              isOpen={showTicketModal}
              onClose={() => setShowTicketModal(false)}
              event={event}
          />
        </div>
      </>
  );
}

export default EventDetail;
