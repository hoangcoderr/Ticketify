import { useState } from "react";
import { useNavigate } from "react-router-dom";
import RippleButton from "../common/RippleButton";
import { X, Ticket, Plus, Minus } from "lucide-react";
import {
  TICKET_TYPES_CONFIG,
  calculateTotalPrice,
  calculateTotalTickets,
  updateTicketQuantity,
  validateTicketSelection,
} from "../../utils/ticketHelpers";
import { isAuthenticated } from "../../services/authService";

function TicketSelectionModal({ isOpen, onClose, event }) {
  const navigate = useNavigate();
  const [selectedTickets, setSelectedTickets] = useState({});

  // Get ticket types based on event price
  const ticketTypes = TICKET_TYPES_CONFIG(event?.price || 100000);

  const handleQuantityChange = (ticketId, change) => {
    setSelectedTickets((prev) => updateTicketQuantity(prev, ticketId, change));
  };

  const getTotalPrice = () => {
    return calculateTotalPrice(selectedTickets, ticketTypes);
  };

  const getTotalTickets = () => {
    return calculateTotalTickets(selectedTickets);
  };

  const handleProceedToPayment = () => {
    // Check if user is logged in
    if (!isAuthenticated()) {
      onClose(); // Close modal
      // Dispatch custom event to trigger login modal in Header
      window.dispatchEvent(new CustomEvent("showLoginModal"));
      return;
    }

    // Validate selection
    const validation = validateTicketSelection(selectedTickets);
    if (!validation.isValid) {
      alert(validation.message);
      return;
    }

    const firstSelectedEntry = Object.entries(selectedTickets)[0];
    const firstTicket = ticketTypes.find((t) => t.id === firstSelectedEntry[0]);

    navigate("/payment", {
      state: {
        event,
        ticketType: firstTicket.name,
        quantity: firstSelectedEntry[1],
        totalPrice: getTotalPrice(),
      },
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl max-h-[85vh] flex flex-col bg-black border border-gray-800/40 rounded-2xl shadow-2xl animate-slideUp overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 px-6 py-4 border-b bg-black/80 backdrop-blur-sm border-gray-800/40">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
                <Ticket className="w-6 h-6 text-green-500" />
                Chọn vé
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {event?.title || "Sự kiện"}
              </p>
            </div>
            <RippleButton
              onClick={onClose}
              className="p-2 transition-colors rounded-lg hover:bg-gray-800/60"
            >
              <X className="w-6 h-6 text-gray-400" />
            </RippleButton>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div
          className="flex-1 p-6 overflow-y-auto"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#22c55e #111827",
          }}
        >
          <div className="space-y-4">
            {ticketTypes.map((ticket) => {
              const quantity = selectedTickets[ticket.id] || 0;
              const isSelected = quantity > 0;

              return (
                <div
                  key={ticket.id}
                  className={`relative p-5 border rounded-xl transition-all duration-300 ${
                    isSelected
                      ? "border-green-500/50 bg-green-500/10 backdrop-blur-sm shadow-lg shadow-green-500/10"
                      : "border-gray-800/40 bg-gray-950/60 backdrop-blur-sm hover:border-gray-700/50 hover:bg-gray-900/60"
                  }`}
                >
                  {/* Badge nếu có */}
                  {ticket.badge && (
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 text-xs font-bold text-white rounded-full shadow-lg bg-gradient-to-r from-orange-600 to-red-600">
                        {ticket.badge}
                      </span>
                    </div>
                  )}

                  <div className="grid gap-4 md:grid-cols-3">
                    {/* Ticket Info */}
                    <div className="md:col-span-2">
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            isSelected ? "bg-green-500/20" : "bg-gray-800/50"
                          }`}
                        >
                          <Ticket
                            className={`w-5 h-5 ${
                              isSelected ? "text-green-500" : "text-gray-500"
                            }`}
                          />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-white">
                            {ticket.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-2">
                            <p className="text-xl font-bold text-green-500">
                              {ticket.price.toLocaleString()}₫
                            </p>
                            {ticket.badge && (
                              <p className="text-xs text-gray-500 line-through">
                                {(ticket.price / 0.8).toLocaleString()}₫
                              </p>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Còn lại: {ticket.available} vé
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex flex-col justify-end md:col-span-1">
                      {quantity > 0 && (
                        <div className="mb-3 text-right">
                          <p className="text-xs text-gray-500">Tạm tính</p>
                          <p className="text-lg font-bold text-green-500">
                            {(ticket.price * quantity).toLocaleString()}₫
                          </p>
                        </div>
                      )}
                      <div className="flex items-center justify-end gap-3">
                        <RippleButton
                          onClick={() => handleQuantityChange(ticket.id, -1)}
                          disabled={quantity === 0}
                          className="p-2 transition-all duration-300 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Minus className="w-5 h-5 text-gray-400" />
                        </RippleButton>
                        <span className="w-12 text-xl font-bold text-center text-white">
                          {quantity}
                        </span>
                        <RippleButton
                          onClick={() => handleQuantityChange(ticket.id, 1)}
                          disabled={quantity >= 10}
                          className="p-2 transition-all duration-300 rounded-lg bg-green-600/30 hover:bg-green-600/50 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-5 h-5 text-green-500" />
                        </RippleButton>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer - Fixed at bottom */}
        <div className="flex-shrink-0 px-6 py-4 border-t bg-black/90 backdrop-blur-md border-gray-800/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-gray-600">Tổng số vé</p>
              <p className="text-lg font-bold text-white">
                {getTotalTickets()} vé
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600">Tổng thanh toán</p>
              <p className="text-2xl font-bold text-green-500">
                {getTotalPrice().toLocaleString()}₫
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <RippleButton
              onClick={onClose}
              className="flex-1 py-3 font-semibold text-gray-300 transition-all duration-300 bg-gray-900/60 hover:bg-gray-800/60 rounded-xl"
            >
              Hủy
            </RippleButton>
            <RippleButton
              onClick={handleProceedToPayment}
              disabled={getTotalTickets() === 0}
              className="flex-1 py-3 font-bold text-white transition-all duration-300 shadow-lg bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30 hover:shadow-green-500/50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Tiếp tục thanh toán
            </RippleButton>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TicketSelectionModal;
