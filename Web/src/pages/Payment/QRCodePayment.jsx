import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RippleButton from "../../components/common/RippleButton";
import {
  QrCode,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";
import { getPaymentByReference } from "../../services/paymentService";
import backgroundImage from "../../assets/background.jpg";

function QRCodePayment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { payment, order, event } = location.state || {};

  const [paymentStatus, setPaymentStatus] = useState(payment?.status || "PENDING");
  const [isPolling, setIsPolling] = useState(true);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(15 * 60); // 15 minutes in seconds

  // Polling để kiểm tra trạng thái thanh toán
  useEffect(() => {
    if (!payment?.paymentReference || !isPolling) return;

    const pollInterval = setInterval(async () => {
      try {
        const updatedPayment = await getPaymentByReference(payment.paymentReference);
        console.log("[QRCodePayment] Payment status:", updatedPayment.status);
        
        setPaymentStatus(updatedPayment.status);

        // Nếu thanh toán thành công hoặc thất bại, dừng polling
        if (updatedPayment.status === "COMPLETED") {
          setIsPolling(false);
          // Redirect to success page after 2 seconds
          setTimeout(() => {
            navigate("/my-tickets", {
              state: { paymentSuccess: true, orderId: order?.id || order?.orderId },
            });
          }, 2000);
        } else if (updatedPayment.status === "FAILED" || updatedPayment.status === "CANCELLED") {
          setIsPolling(false);
        }
      } catch (error) {
        console.error("[QRCodePayment] Error polling payment status:", error);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [payment?.paymentReference, isPolling, navigate, order]);

  // Countdown timer
  useEffect(() => {
    if (!isPolling || paymentStatus !== "PENDING") return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setIsPolling(false);
          // Redirect về trang event khi hết thời gian
          setTimeout(() => {
            if (event?.id) {
              navigate(`/event/${event.id}`, {
                state: { message: "Hết thời gian thanh toán. Vui lòng đặt vé lại." }
              });
            } else {
              navigate("/");
            }
          }, 1000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPolling, paymentStatus, navigate, event]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusIcon = () => {
    switch (paymentStatus) {
      case "COMPLETED":
        return <CheckCircle2 className="w-8 h-8 text-green-500" />;
      case "FAILED":
      case "CANCELLED":
        return <XCircle className="w-8 h-8 text-red-500" />;
      default:
        return <Clock className="w-8 h-8 text-yellow-500 animate-pulse" />;
    }
  };

  const getStatusText = () => {
    switch (paymentStatus) {
      case "COMPLETED":
        return "Thanh toán thành công!";
      case "FAILED":
        return "Thanh toán thất bại";
      case "CANCELLED":
        return "Thanh toán đã bị hủy";
      default:
        return "Đang chờ thanh toán...";
    }
  };

  if (!payment || !order || !event) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-white text-xl mb-4">Không tìm thấy thông tin thanh toán</p>
          <RippleButton
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-green-500 text-white rounded-lg"
          >
            Về trang chủ
          </RippleButton>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Background */}
      <div className="fixed inset-0 z-[-1]">
        <div
          className="absolute inset-0 bg-center bg-cover"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
        <div className="absolute inset-0 bg-black/90" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black" />
      </div>

      <div className="relative z-10 min-h-screen font-['Inter',sans-serif] pb-12">
        {/* Header */}
        <div className="sticky top-0 z-50 border-b bg-black/80 backdrop-blur-xl border-gray-800/50">
          <div className="px-4 py-4 mx-auto max-w-4xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <RippleButton
                onClick={() => navigate(-1)}
                className="p-2 transition-colors rounded-lg hover:bg-gray-800"
              >
                <ChevronLeft className="w-6 h-6 text-gray-400" />
              </RippleButton>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white">Thanh toán bằng QR Code</h1>
                <p className="text-sm text-gray-400">Quét mã QR để hoàn tất thanh toán</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-8 mx-auto max-w-4xl sm:px-6 lg:px-8">
          <div className="space-y-6">
            {/* Status Card */}
            <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
              <div className="flex items-center justify-center gap-4 mb-4">
                {getStatusIcon()}
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-white">{getStatusText()}</h2>
                  {paymentStatus === "PENDING" && (
                    <p className="text-sm text-gray-400 mt-1">
                      Thời gian còn lại: {formatTime(countdown)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* QR Code Card */}
            {paymentStatus === "PENDING" && payment.qrCodeUrl && (
              <div className="p-6 border shadow-lg bg-white rounded-xl">
                <div className="text-center mb-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Quét mã QR để thanh toán
                  </h3>
                  <p className="text-sm text-gray-600">
                    Sử dụng ứng dụng ngân hàng để quét mã QR
                  </p>
                </div>
                <div className="flex justify-center mb-4">
                  <img
                    src={payment.qrCodeUrl}
                    alt="QR Code"
                    className="w-64 h-64 border-4 border-gray-200 rounded-lg"
                  />
                </div>
                <div className="text-center">
                  <button
                    onClick={() => copyToClipboard(payment.qrCodeUrl)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-green-500" />
                        Đã sao chép
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Sao chép link QR
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Payment Info */}
            <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
              <h3 className="text-lg font-bold text-white mb-4">Thông tin thanh toán</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Mã đơn hàng</span>
                  <span className="text-white font-medium">{order.orderNumber || order.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Sự kiện</span>
                  <span className="text-white font-medium">{event.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Số tiền</span>
                  <span className="text-green-500 font-bold text-xl">
                    {payment.amount?.toLocaleString("vi-VN")}₫
                  </span>
                </div>
                {payment.paymentReference && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Mã tham chiếu</span>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-mono text-sm">
                        {payment.paymentReference}
                      </span>
                      <button
                        onClick={() => copyToClipboard(payment.paymentReference)}
                        className="p-1 text-gray-400 hover:text-white transition-colors"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Instructions */}
            {paymentStatus === "PENDING" && (
              <div className="p-6 border shadow-lg bg-blue-500/10 border-blue-500/40 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-3">Hướng dẫn thanh toán</h3>
                <ol className="space-y-2 text-sm text-gray-300 list-decimal list-inside">
                  <li>Mở ứng dụng ngân hàng trên điện thoại (MoMo, ZaloPay, VNPay, v.v.)</li>
                  <li>Chọn tính năng quét mã QR</li>
                  <li>Quét mã QR ở trên</li>
                  <li>Kiểm tra thông tin và xác nhận thanh toán</li>
                  <li>Trang này sẽ tự động cập nhật khi thanh toán thành công</li>
                </ol>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <RippleButton
                onClick={() => navigate(-1)}
                className="flex-1 py-3 font-semibold text-white transition-all duration-300 bg-gray-800 hover:bg-gray-700 rounded-xl"
              >
                Quay lại
              </RippleButton>
              {paymentStatus === "PENDING" && (
                <RippleButton
                  onClick={() => {
                    setIsPolling(true);
                    setCountdown(15 * 60);
                  }}
                  className="flex-1 py-3 font-semibold text-white transition-all duration-300 bg-green-600 hover:bg-green-500 rounded-xl flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-5 h-5" />
                  Làm mới
                </RippleButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default QRCodePayment;

