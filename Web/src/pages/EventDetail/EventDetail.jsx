import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import RippleButton from "../../components/common/RippleButton";
import { Ticket } from "lucide-react";
import EventDetailHeader from "../../components/events/EventDetailHeader";
import EventDetailsCard from "../../components/events/EventDetailsCard";
import EventTabs from "../../components/events/EventTabs";
import EventGrid from "../../components/events/EventGrid";
import TicketSelectionModal from "../../components/modals/TicketSelectionModal";
import { getEventById, getRecommendedEvents } from "../../mock/mockData";
import backgroundImage from "../../assets/background.jpg";

function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [showTicketModal, setShowTicketModal] = useState(false);

  const handleEventClick = (event) => {
    navigate(`/event/${event.id}`);
  };

  const changeToSearchPage = () => {
    navigate("/search");
    window.scrollTo(0, 0);
  };

  const handleBuyTicket = () => {
    setShowTicketModal(true);
  };

  // Fetch event detail from mock data
  useEffect(() => {
    // Scroll to top immediately to show loading spinner
    window.scrollTo({ top: 0, behavior: "instant" });

    // Reset loading state when ID changes
    setLoading(true);
    setEvent(null);

    const fetchEventDetail = async () => {
      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Get event by ID from mock data
        const eventData = getEventById(id);

        if (eventData) {
          setEvent(eventData);
          // Get recommended events (exclude current)
          const recommended = getRecommendedEvents(id, 8);
          setRecommendedEvents(recommended);
        } else {
          setEvent(null);
        }
      } catch (error) {
        console.error("Error fetching event detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center font-['Inter',sans-serif]">
        <div className="w-16 h-16 mb-4 border-4 border-gray-800 rounded-full border-t-green-500 animate-spin"></div>
        <p className="text-lg text-gray-500">Đang tải thông tin sự kiện...</p>
      </div>
    );
  }

  if (!event) {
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
            Rất tiếc, chúng tôi không tìm thấy sự kiện bạn đang tìm kiếm.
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
                      src={event.image}
                      alt={event.title}
                      className="object-cover w-full h-full transition-transform duration-500 transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/80 via-transparent to-transparent group-hover:opacity-100"></div>
                  </div>
                </div>

                {/* CTA Card */}
                <div className="p-4 border shadow-lg bg-black/70 backdrop-blur-md border-green-500/30 rounded-xl shadow-green-500/10">
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <p className="mb-1 text-xs text-gray-400">Giá vé từ</p>
                      <p className="text-2xl font-bold text-green-500">
                        {event.price.toLocaleString()}₫
                      </p>
                    </div>
                  </div>
                  <RippleButton
                    className="w-full py-3.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all duration-300 flex items-center justify-center gap-2"
                    onClick={handleBuyTicket}
                  >
                    <Ticket className="w-5 h-5" />
                    Mua vé ngay
                  </RippleButton>
                </div>
              </div>

              {/* Right - Event Details */}
              <EventDetailsCard event={event} onBuyTicket={handleBuyTicket} />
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
