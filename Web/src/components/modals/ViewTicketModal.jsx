import React, { useState, useEffect } from "react";
import { X, Download, QrCode, Calendar, Clock, MapPin, User, Ticket } from "lucide-react";
import { getTicketInfo } from "../../services/ticketService";
import { eventService } from "../../services/eventService";
import { getTicketType } from "../../services/adminService";

function ViewTicketModal({ ticket, isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [ticketInfo, setTicketInfo] = useState(null);
  const [eventData, setEventData] = useState(null);
  const [ticketTypeData, setTicketTypeData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && ticket) {
      fetchTicketDetails();
    }
  }, [isOpen, ticket]);

  const fetchTicketDetails = async () => {
    if (!ticket || !ticket.id) return;
    
    setLoading(true);
    setError("");
    
    try {
      // Try to fetch QR code, if not exists, generate it
      const { getTicketQrCode, generateTicketQrCode } = await import("../../services/ticketService");
      let qrResponse;
      try {
        qrResponse = await getTicketQrCode(ticket.id, true);
        console.log("[ViewTicketModal] Fetched QR code:", qrResponse);
      } catch (fetchError) {
        // If QR code doesn't exist, generate it
        console.log("[ViewTicketModal] QR code not found, generating...", fetchError);
        qrResponse = await generateTicketQrCode(ticket.id, true);
        console.log("[ViewTicketModal] Generated QR code:", qrResponse);
      }
      setTicketInfo(qrResponse);
      
      // Fetch event details
      if (ticket.eventId) {
        try {
          const eventResponse = await eventService.getEventDetail(ticket.eventId);
          if (eventResponse && eventResponse.data) {
            setEventData(eventResponse.data);
          }
        } catch (err) {
          console.warn("Could not fetch event details:", err);
        }
      }
      
      // Fetch ticket type details
      if (ticket.ticketTypeId) {
        try {
          const ticketType = await getTicketType(ticket.ticketTypeId);
          setTicketTypeData(ticketType);
        } catch (err) {
          console.warn("Could not fetch ticket type details:", err);
        }
      }
    } catch (err) {
      console.error("Error fetching ticket details:", err);
      setError(err.message || "Không thể tải thông tin vé!");
    } finally {
      setLoading(false);
    }
  };

  const downloadTicket = async () => {
    if (!ticketInfo || !ticketInfo.qrImageBase64) {
      // Thử fetch lại QR code nếu chưa có
      try {
        setLoading(true);
        const { getTicketQrCode, generateTicketQrCode } = await import("../../services/ticketService");
        let qrResponse;
        try {
          qrResponse = await getTicketQrCode(ticket.id, true);
        } catch (fetchError) {
          console.log("QR code not found, generating...", fetchError);
          qrResponse = await generateTicketQrCode(ticket.id, true);
        }
        setTicketInfo(qrResponse);
        
        if (!qrResponse || !qrResponse.qrImageBase64) {
          alert("Không có QR code để tải xuống!");
          setLoading(false);
          return;
        }
        
        // Tiếp tục download với QR code mới
        downloadQRImage(qrResponse.qrImageBase64);
      } catch (err) {
        console.error("Error fetching/generating QR code for download:", err);
        alert("Không thể tải QR code: " + (err.message || "Lỗi không xác định"));
      } finally {
        setLoading(false);
      }
      return;
    }

    downloadQRImage(ticketInfo.qrImageBase64);
  };

  const downloadQRImage = (qrImageBase64) => {
    try {
      // Extract base64 string (remove data:image/png;base64, prefix if exists)
      let base64String = qrImageBase64;
      if (base64String.startsWith('data:image/png;base64,')) {
        base64String = base64String.replace('data:image/png;base64,', '');
      }

      // Convert base64 to blob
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
    } catch (err) {
      console.error("Error downloading QR image:", err);
      alert(`Không thể tải xuống QR code: ${err.message || "Lỗi không xác định"}`);
    }
  };

  if (!isOpen || !ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl border border-white/10 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-white/10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Ticket className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Chi tiết vé</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
            </div>
          ) : error ? (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400">
              {error}
            </div>
          ) : (
            <>
              {/* Event Info */}
              {eventData && (
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-4">{eventData.title || ticket.eventTitle}</h3>
                  <div className="space-y-3">
                    {eventData.sessions && eventData.sessions.length > 0 && (
                      <>
                        <div className="flex items-center gap-3 text-gray-300">
                          <Calendar className="w-5 h-5 text-green-400" />
                          <span>{ticket.eventDate}</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-300">
                          <Clock className="w-5 h-5 text-emerald-400" />
                          <span>{ticket.eventTime}</span>
                        </div>
                      </>
                    )}
                    {eventData.venue && (
                      <div className="flex items-center gap-3 text-gray-300">
                        <MapPin className="w-5 h-5 text-green-400" />
                        <span>{eventData.venue.fullAddress || eventData.venue.name || ticket.eventLocation}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Ticket Type */}
              {ticketTypeData && (
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Loại vé</p>
                      <p className="text-lg font-semibold text-white">
                        {ticketTypeData.ticketName || ticketTypeData.name || ticket.ticketCategory}
                      </p>
                    </div>
                    {ticketTypeData.price && (
                      <div className="text-right">
                        <p className="text-sm text-gray-400 mb-1">Giá vé</p>
                        <p className="text-lg font-bold text-green-400">
                          {parseFloat(ticketTypeData.price).toLocaleString("vi-VN")} ₫
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* QR Code */}
              {ticketInfo && ticketInfo.qrImageBase64 ? (
                <div className="bg-white/5 rounded-xl p-6 border border-white/10 text-center">
                  <div className="mb-4">
                    <QrCode className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <h4 className="text-lg font-semibold text-white mb-2">Mã QR vé</h4>
                    <p className="text-sm text-gray-400">
                      Quét mã này tại cửa vào sự kiện
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-lg inline-block mb-4">
                    <img
                      src={ticketInfo.qrImageBase64.startsWith('data:') 
                        ? ticketInfo.qrImageBase64 
                        : `data:image/png;base64,${ticketInfo.qrImageBase64}`}
                      alt="QR Code"
                      className="w-64 h-64 mx-auto"
                      onError={(e) => {
                        console.error("Error loading QR image:", e);
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                  <button
                    onClick={downloadTicket}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all font-medium mx-auto"
                  >
                    <Download className="w-5 h-5" />
                    Tải xuống QR Code
                  </button>
                </div>
              ) : (
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-yellow-400 text-center">
                  QR code đang được tạo, vui lòng thử lại sau!
                </div>
              )}

              {/* Ticket Info */}
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-gray-300">
                    <User className="w-5 h-5 text-green-400" />
                    <span className="text-sm">Mã vé: <span className="font-mono text-white">{ticket.id}</span></span>
                  </div>
                  {ticket.orderId && (
                    <div className="flex items-center gap-3 text-gray-300">
                      <Ticket className="w-5 h-5 text-emerald-400" />
                      <span className="text-sm">Mã đơn hàng: <span className="font-mono text-white">{ticket.orderId}</span></span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ViewTicketModal;

