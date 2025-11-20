import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import {
  Camera,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  ArrowLeft,
  Ticket,
  User,
  Calendar,
} from "lucide-react";
import { getCurrentUser, isAuthenticated } from "../../services/authService";
import { scanTicket, getMyOrganizerEvents } from "../../services/ticketScanService";
import "./OrganizerTicketScanner.css";

const OrganizerTicketScanner = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");
  
  const html5QrCodeRef = useRef(null);
  const scannerInitialized = useRef(false);

  // Audio refs
  const successAudioRef = useRef(null);
  const errorAudioRef = useRef(null);

  // Check authorization
  useEffect(() => {
    const checkAuth = async () => {
      if (!isAuthenticated()) {
        navigate("/");
        return;
      }

      const user = getCurrentUser();
      if (!user) {
        navigate("/");
        return;
      }

      setCurrentUser(user);

      // Check if user is ADMIN (has full access)
      const role = user.role || user.roles?.[0] || "";
      const normalizedRole = role.replace("ROLE_", "").toUpperCase();
      const isAdmin = normalizedRole === "ADMIN";

      // Fetch organizer's events
      try {
        const myEvents = await getMyOrganizerEvents();
        
        // If not admin and no events (means not an organizer), deny access
        if (!isAdmin && myEvents.length === 0) {
          setError("Bạn không có quyền truy cập trang này. Chỉ dành cho Ban tổ chức hoặc Admin.");
          setTimeout(() => navigate("/"), 3000);
          return;
        }
        
        setEvents(myEvents);
        
        if (myEvents.length === 0) {
          setError("Bạn chưa có sự kiện nào. Vui lòng tạo sự kiện trước.");
        }
      } catch (err) {
        console.error("Error fetching events:", err);
        
        // If error is "not found organizer" and not admin, deny access
        if (!isAdmin && err.message?.includes("ban tổ chức")) {
          setError("Bạn chưa đăng ký làm Ban tổ chức. Vui lòng tạo sự kiện để đăng ký.");
          setTimeout(() => navigate("/"), 3000);
          return;
        }
        
        setError(err.message || "Không thể tải danh sách sự kiện!");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  // Initialize scanner when event is selected
  useEffect(() => {
    if (selectedEventId && !scannerInitialized.current) {
      initializeScanner();
    }

    return () => {
      if (html5QrCodeRef.current) {
        html5QrCodeRef.current.stop().catch(console.error);
      }
    };
  }, [selectedEventId]);

  const initializeScanner = async () => {
    try {
      const html5QrCode = new Html5Qrcode("qr-reader");
      html5QrCodeRef.current = html5QrCode;
      scannerInitialized.current = true;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        onScanSuccess,
        onScanError
      );

      setScanning(true);
    } catch (err) {
      console.error("Error starting scanner:", err);
      setError("Không thể khởi động camera. Vui lòng cho phép truy cập camera.");
    }
  };

  const onScanSuccess = async (decodedText) => {
    if (!selectedEventId) return;

    // Pause scanner
    if (html5QrCodeRef.current) {
      await html5QrCodeRef.current.pause();
    }

    setScanning(false);

    // Call API to scan ticket
    try {
      const result = await scanTicket(decodedText, selectedEventId);
      
      setScanResult(result);

      // Play sound
      if (result.result === "SUCCESS") {
        playSuccessSound();
      } else {
        playErrorSound();
      }

      // Auto close success modal after 2 seconds
      if (result.result === "SUCCESS") {
        setTimeout(() => {
          resumeScanning();
        }, 2000);
      }
    } catch (err) {
      console.error("Error scanning ticket:", err);
      setScanResult({
        result: "FAILED",
        message: err.message || "Lỗi khi quét vé!",
      });
      playErrorSound();
    }
  };

  const onScanError = (errorMessage) => {
    // Ignore scan errors (happens frequently when no QR in view)
  };

  const resumeScanning = async () => {
    setScanResult(null);
    setScanning(true);
    
    if (html5QrCodeRef.current) {
      await html5QrCodeRef.current.resume();
    }
  };

  const playSuccessSound = () => {
    if (successAudioRef.current) {
      successAudioRef.current.play().catch(console.error);
    }
  };

  const playErrorSound = () => {
    if (errorAudioRef.current) {
      errorAudioRef.current.play().catch(console.error);
    }
  };

  const handleEventChange = (e) => {
    const eventId = e.target.value;
    setSelectedEventId(eventId);
    setScanResult(null);
    
    // Stop current scanner if running
    if (html5QrCodeRef.current) {
      html5QrCodeRef.current.stop().catch(console.error);
      scannerInitialized.current = false;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-white/60">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error && !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-6 max-w-md">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-300 text-center">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Audio elements */}
      <audio ref={successAudioRef} src="/sounds/success.mp3" preload="auto" />
      <audio ref={errorAudioRef} src="/sounds/error.mp3" preload="auto" />

      {/* Header */}
      <div className="bg-black/40 border-b border-white/10 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Quay lại</span>
            </button>
            <h1 className="text-xl font-bold">Soát Vé Sự Kiện</h1>
            <div className="w-20"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Event Selection */}
        <div className="bg-gray-900/70 border border-white/10 rounded-xl p-6 backdrop-blur">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-semibold">Chọn Sự Kiện</h2>
          </div>
          
          {events.length === 0 ? (
            <div className="text-center py-8">
              <Ticket className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">Bạn chưa có sự kiện nào</p>
            </div>
          ) : (
            <select
              value={selectedEventId}
              onChange={handleEventChange}
              className="w-full rounded-lg border border-white/10 bg-gray-950/70 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-green-500/60"
            >
              <option value="">-- Chọn sự kiện để soát vé --</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Scanner */}
        {selectedEventId && (
          <div className="bg-gray-900/70 border border-white/10 rounded-xl p-6 backdrop-blur">
            <div className="flex items-center gap-2 mb-4">
              <Camera className="w-5 h-5 text-green-500" />
              <h2 className="text-lg font-semibold">Quét Mã QR</h2>
            </div>

            <div className="relative">
              <div
                id="qr-reader"
                className="rounded-lg overflow-hidden border-2 border-green-500/30"
              ></div>
              
              {!scanning && !scanResult && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                  <Loader2 className="w-8 h-8 text-green-500 animate-spin" />
                </div>
              )}
            </div>

            <p className="text-sm text-gray-400 text-center mt-4">
              {scanning ? "Đang quét... Hướng camera vào mã QR" : "Đang khởi động camera..."}
            </p>
          </div>
        )}
      </div>

      {/* Scan Result Modal */}
      {scanResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div
            className={`w-full max-w-md rounded-2xl p-8 text-center animate-slideUp ${
              scanResult.result === "SUCCESS"
                ? "bg-gradient-to-br from-green-500 to-emerald-600"
                : "bg-gradient-to-br from-red-500 to-rose-600"
            }`}
          >
            {scanResult.result === "SUCCESS" ? (
              <>
                <CheckCircle2 className="w-20 h-20 text-white mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-white mb-2">VÉ HỢP LỆ</h2>
                <p className="text-white/90 text-lg mb-6">{scanResult.message}</p>
                
                <div className="bg-white/20 rounded-xl p-4 space-y-2 text-left">
                  {scanResult.ownerName && (
                    <div className="flex items-center gap-2">
                      <User className="w-5 h-5 text-white/80" />
                      <span className="text-white font-medium">{scanResult.ownerName}</span>
                    </div>
                  )}
                  {scanResult.ticketTypeName && (
                    <div className="flex items-center gap-2">
                      <Ticket className="w-5 h-5 text-white/80" />
                      <span className="text-white font-medium">{scanResult.ticketTypeName}</span>
                    </div>
                  )}
                </div>

                <p className="text-white/70 text-sm mt-4">Tự động quét tiếp sau 2 giây...</p>
              </>
            ) : (
              <>
                <XCircle className="w-20 h-20 text-white mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-white mb-2">VÉ KHÔNG HỢP LỆ</h2>
                <p className="text-white/90 text-lg mb-6">{scanResult.message}</p>
                
                <button
                  onClick={resumeScanning}
                  className="w-full bg-white text-red-600 font-bold py-3 px-6 rounded-xl hover:bg-gray-100 transition"
                >
                  Đóng và Quét Tiếp
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerTicketScanner;
