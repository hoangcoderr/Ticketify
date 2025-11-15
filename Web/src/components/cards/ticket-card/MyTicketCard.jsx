import React from "react";
import {
  Calendar,
  MapPin,
  Clock,
  QrCode,
  Download,
  Share2,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

function MyTicketCard({ ticket, onViewTicket, onDownload }) {
  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "text-green-400 bg-green-500/10 border-green-500/30";
      case "pending":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "cancelled":
        return "text-red-400 bg-red-500/10 border-red-500/30";
      default:
        return "text-gray-400 bg-gray-500/10 border-gray-500/30";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <AlertCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "confirmed":
        return "Đã xác nhận";
      case "pending":
        return "Đang xử lý";
      case "cancelled":
        return "Đã hủy";
      default:
        return status;
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden hover:border-green-500/50 transition-all duration-300 group">
      <div className="flex flex-col lg:flex-row">
        {/* Image */}
        <div className="lg:w-64 h-48 lg:h-auto relative overflow-hidden">
          <img
            src={ticket.eventImage}
            alt={ticket.eventTitle}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div
            className={`absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full border ${getStatusColor(
              ticket.status
            )} backdrop-blur-md`}
          >
            {getStatusIcon(ticket.status)}
            <span className="text-xs font-semibold">
              {getStatusText(ticket.status)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-green-400 transition-colors">
                {ticket.eventTitle}
              </h3>

              <div className="space-y-2">
                <div className="flex items-center gap-3 text-gray-300">
                  <Calendar className="w-4 h-4 text-green-500" />
                  <span className="text-sm">{ticket.eventDate}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm">{ticket.eventTime}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <MapPin className="w-4 h-4 text-green-400" />
                  <span className="text-sm">{ticket.eventLocation}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 text-xs font-medium">
                  {ticket.ticketCategory}
                </span>
                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-gray-300 text-xs font-medium">
                  Số lượng: {ticket.quantity}
                </span>
              </div>
            </div>

            {/* Price and Actions */}
            <div className="lg:text-right space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-1">Tổng tiền</p>
                <p className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
                  {ticket.totalPrice.toLocaleString("vi-VN")} ₫
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => onViewTicket && onViewTicket(ticket)}
                  className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-medium"
                >
                  <QrCode className="w-4 h-4" />
                  Xem vé
                </button>
                <div className="flex gap-2">
                  <button 
                    onClick={() => onDownload && onDownload(ticket)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/10 transition-all"
                    title="Tải xuống QR code"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-white/5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/10 transition-all" title="Chia sẻ">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyTicketCard;
