import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import RippleButton from "../../components/common/RippleButton";
import {
  Calendar,
  MapPin,
  Clock,
  User,
  Shield,
  CheckCircle2,
  ChevronLeft,
  Ticket,
  Wallet,
  XCircle,
} from "lucide-react";
import { getCurrentUser, getUserFullInfo, isAuthenticated } from "../../services/authService";
import { getUserById } from "../../services/userService";
import { createOrder } from "../../services/orderService";
import { createPayment } from "../../services/paymentService";
import { getSessionsByEvent } from "../../services/adminService";
import {
  PAYMENT_METHODS,
  validatePaymentForm,
} from "../../utils/paymentHelpers";
import backgroundImage from "../../assets/background.jpg";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("qr_code"); // Default to QR code
  const [errors, setErrors] = useState({});

  const { event, orderItems, totalPrice, totalTickets } = location.state || {};
  
  // Backward compatibility: support old format (ticketType, quantity)
  const legacyTicketType = location.state?.ticketType;
  const legacyQuantity = location.state?.quantity;

  // Get current user from auth service
  const currentUser = getCurrentUser();
  const [userInfo, setUserInfo] = useState(null);
  const [loadingUserInfo, setLoadingUserInfo] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: currentUser?.email || "",
    phone: "",
    notes: "",
  });

  // Fetch user info from API if logged in
  useEffect(() => {
    const fetchUserInfo = async () => {
      if (isAuthenticated() && currentUser?.id) {
        try {
          setLoadingUserInfo(true);
          const userData = await getUserById(currentUser.id);
          setUserInfo(userData);
          // Auto-fill form with user info
          setFormData(prev => ({
            ...prev,
            fullName: userData.fullName || prev.fullName,
            email: userData.email || prev.email,
            phone: userData.phone || prev.phone,
          }));
        } catch (error) {
          console.warn("[Payment] Could not fetch user info:", error);
          // Fallback to localStorage user info
          const userFullInfo = getUserFullInfo(currentUser.email);
          if (userFullInfo) {
            setFormData(prev => ({
              ...prev,
              fullName: userFullInfo.fullName || prev.fullName,
              email: userFullInfo.email || prev.email,
              phone: userFullInfo.phone || prev.phone,
            }));
          }
        } finally {
          setLoadingUserInfo(false);
        }
      }
    };

    fetchUserInfo();
  }, [currentUser?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    // Debug: Log state data
    console.log("[Payment] Location state:", location.state);
    console.log("[Payment] Event:", event);
    console.log("[Payment] Order items:", orderItems);
    console.log("[Payment] Total price:", totalPrice);

    // Validate required data
    if (!event) {
      console.warn("[Payment] No event found, redirecting to home");
      navigate("/");
      return;
    }
    
    // Check if we have orderItems (new format) or legacy format
    if (!orderItems && (!legacyTicketType || !legacyQuantity)) {
      console.warn("[Payment] No order items found, redirecting to home");
      navigate("/");
      return;
    }
  }, [event, orderItems, legacyTicketType, legacyQuantity, navigate, location.state, totalPrice]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handlePayment = async () => {
    // Validate form
    const validation = validatePaymentForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      alert("Vui lòng điền đầy đủ thông tin hợp lệ!");
      return;
    }

    setLoading(true);
    try {
      // Get sessionId from first order item or event.sessions
      let sessionId = null;
      
      console.log("[Payment] Checking for sessionId...");
      console.log("[Payment] Order items:", orderItems);
      console.log("[Payment] Event sessions:", event.sessions);
      
      // Try to get sessionId from orderItems first
      if (orderItems && orderItems.length > 0 && orderItems[0].sessionId) {
        sessionId = orderItems[0].sessionId;
        console.log("[Payment] Found sessionId from orderItems:", sessionId);
      } 
      // Try to get from event.sessions
      else if (event.sessions && Array.isArray(event.sessions) && event.sessions.length > 0) {
        // Sessions have 'id' field
        sessionId = event.sessions[0].id || event.sessions[0].sessionId;
        console.log("[Payment] Found sessionId from event.sessions:", sessionId);
      } 
      // If no sessions in event, try to fetch from API
      else {
        console.log("[Payment] No sessions in event, fetching from API...");
        try {
          const sessions = await getSessionsByEvent(event.id);
          console.log("[Payment] Fetched sessions:", sessions);
          if (sessions && Array.isArray(sessions) && sessions.length > 0) {
            sessionId = sessions[0].id || sessions[0].sessionId;
            console.log("[Payment] Found sessionId from API:", sessionId);
          } else {
            throw new Error("Sự kiện này chưa có session nào!");
          }
        } catch (sessionError) {
          console.error("[Payment] Error fetching sessions:", sessionError);
          throw new Error("Không tìm thấy session cho sự kiện này!");
        }
      }
      
      if (!sessionId) {
        throw new Error("Không tìm thấy session cho sự kiện này!");
      }

      // Step 1: Create Order
      console.log("[Payment] Creating order...");
      console.log("[Payment] Order items:", orderItems);
      console.log("[Payment] Event:", event);
      console.log("[Payment] Session ID:", sessionId);
      
      // Map orderItems to OrderService format (ticketId -> ticketTypeId)
      const mappedItems = (orderItems || (legacyTicketType && legacyQuantity ? [{
        ticketId: "legacy",
        quantity: legacyQuantity,
      }] : [])).map(item => ({
        ticketTypeId: item.ticketId, // OrderService expects ticketTypeId
        quantity: item.quantity,
      }));
      
      console.log("[Payment] Mapped items:", mappedItems);
      
      const orderResponse = await createOrder({
        eventId: event.id,
        sessionId: sessionId,
        items: mappedItems,
        customerEmail: formData.email,
        customerName: formData.fullName,
        customerPhone: formData.phone,
      });

      console.log("[Payment] Order created:", orderResponse);
      const orderId = orderResponse.id || orderResponse.orderId;
      const orderNumber = orderResponse.orderNumber || orderId;

      // Step 2: Create Payment
      console.log("[Payment] Creating payment...");
      const paymentResponse = await createPayment({
        orderId: orderId,
        orderNumber: orderNumber,
        customerUserId: currentUser?.id,
        customerEmail: formData.email,
        customerName: formData.fullName,
        customerPhone: formData.phone,
        amount: totalPrice,
        description: `Thanh toán đơn hàng ${orderNumber} - ${event.title}`,
        currency: "VND",
        returnUrl: `${window.location.origin}/payment/success?orderId=${orderId}`,
        cancelUrl: `${window.location.origin}/payment/cancel?orderId=${orderId}`,
        paymentMethod: "SEPAY_VA",
        orderInfo: `Thanh toán đơn hàng ${orderNumber}`,
      });

      console.log("[Payment] Payment created:", paymentResponse);
      
      // Step 3: Navigate to QR code page
      navigate("/payment/qr", {
        state: {
          payment: paymentResponse,
          order: orderResponse,
          event: event,
        },
      });
    } catch (error) {
      console.error("[Payment] Error:", error);
      alert(
        error.message ||
          "Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại!"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 font-['Inter',sans-serif]">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-white text-xl mb-4">Không tìm thấy thông tin sự kiện</p>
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

        {/* Decorative Background Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-purple-600/5 blur-3xl" />
          <div className="absolute rounded-full -bottom-40 -left-40 w-96 h-96 bg-blue-600/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-purple-600/5 via-transparent to-blue-600/5 rounded-full blur-3xl" />
        </div>
      </div>

      <div className="relative z-10 min-h-screen font-['Inter',sans-serif] pb-12">
        {/* Header */}
        <div className="sticky top-0 z-50 border-b bg-black/80 backdrop-blur-xl border-gray-800/50">
          <div className="px-4 py-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <RippleButton
                onClick={() => navigate(-1)}
                className="p-2 transition-colors rounded-lg hover:bg-gray-800"
              >
                <ChevronLeft className="w-6 h-6 text-gray-400" />
              </RippleButton>
              <div>
                <h1 className="text-xl font-bold text-white">
                  Thanh toán đơn hàng
                </h1>
                <p className="text-sm text-gray-400">Hoàn tất đặt vé của bạn</p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Payment Form */}
            <div className="space-y-6 lg:col-span-2">
              {/* Customer Information */}
              <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                    <User className="w-5 h-5 text-green-500" />
                    Thông tin người mua
                  </h2>
                  {isAuthenticated() && userInfo && (
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
                      Đã đăng nhập
                    </span>
                  )}
                </div>
                
                {loadingUserInfo ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-3 text-gray-400">Đang tải thông tin...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-left text-gray-400">
                        Họ và tên *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        disabled={isAuthenticated() && userInfo?.fullName}
                        className={`w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                          isAuthenticated() && userInfo?.fullName ? "opacity-70 cursor-not-allowed" : ""
                        }`}
                        placeholder="Nhập họ và tên"
                      />
                      {isAuthenticated() && userInfo?.fullName && (
                        <p className="mt-1 text-xs text-gray-500">Thông tin từ tài khoản của bạn</p>
                      )}
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="block mb-2 text-sm font-medium text-left text-gray-400">
                          Email *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          disabled={isAuthenticated() && userInfo?.email}
                          className={`w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                            isAuthenticated() && userInfo?.email ? "opacity-70 cursor-not-allowed" : ""
                          }`}
                          placeholder="email@example.com"
                        />
                        {isAuthenticated() && userInfo?.email && (
                          <p className="mt-1 text-xs text-gray-500">Email đăng nhập</p>
                        )}
                      </div>
                      <div>
                        <label className="block mb-2 text-sm font-medium text-left text-gray-400">
                          Số điện thoại *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          disabled={isAuthenticated() && userInfo?.phone}
                          className={`w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                            isAuthenticated() && userInfo?.phone ? "opacity-70 cursor-not-allowed" : ""
                          }`}
                          placeholder="0912345678"
                        />
                        {isAuthenticated() && userInfo?.phone && (
                          <p className="mt-1 text-xs text-gray-500">Số điện thoại từ tài khoản</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-medium text-left text-gray-400">
                        Ghi chú (không bắt buộc)
                      </label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows="3"
                        className="w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg resize-none border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="Yêu cầu đặc biệt (nếu có)..."
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                <h2 className="flex items-center gap-2 mb-6 text-xl font-bold text-white">
                  <Wallet className="w-5 h-5 text-green-500" />
                  Phương thức thanh toán
                </h2>
                {PAYMENT_METHODS.length > 0 && (
                  <div className="p-4 rounded-xl border-2 border-green-500 bg-green-500/15 shadow-lg shadow-green-500/20">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-green-500/20">
                        {(() => {
                          const Icon = PAYMENT_METHODS[0].icon;
                          return <Icon className="w-6 h-6 text-green-500" />;
                        })()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold text-white">
                            {PAYMENT_METHODS[0].name}
                          </p>
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="mt-1 text-sm text-gray-400">
                          {PAYMENT_METHODS[0].description}
                        </p>
                        <p className="mt-3 text-xs text-gray-500">
                          Sau khi xác nhận thanh toán, bạn sẽ nhận được mã QR để quét và hoàn tất thanh toán.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Security Notice */}
              <div className="p-4 border shadow-lg bg-gradient-to-r from-green-500/15 to-blue-500/10 border-green-500/40 rounded-xl backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="mb-1 text-sm font-medium text-white">
                      Thanh toán an toàn & bảo mật
                    </p>
                    <p className="text-xs text-gray-400">
                      Thông tin của bạn được mã hóa và bảo vệ bởi công nghệ SSL.
                      Chúng tôi không lưu trữ thông tin thẻ của bạn.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Order Summary */}
            <div className="lg:col-span-1">
              <div className="sticky space-y-6 top-24">
                {/* Event Info Card */}
                <div className="overflow-hidden border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                  <div className="relative h-48">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="object-cover w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-lg font-bold text-white line-clamp-2">
                        {event.title}
                      </h3>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="flex items-start gap-3 text-sm">
                      <Calendar className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-400">Ngày diễn ra</p>
                        <p className="font-medium text-white">{event.date}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 text-sm">
                      <Clock className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-400">Thời gian</p>
                        <p className="font-medium text-white">{event.time}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-gray-400">Địa điểm</p>
                        <p className="font-medium text-white">
                          {event.location}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Details */}
                <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                  <h3 className="flex items-center gap-2 mb-4 text-lg font-bold text-white">
                    <Ticket className="w-5 h-5 text-green-500" />
                    Chi tiết đơn hàng
                  </h3>
                  <div className="space-y-3">
                    {/* Display order items */}
                    {(orderItems && orderItems.length > 0) ? (
                      <>
                        {orderItems.map((item, index) => (
                          <div key={item.ticketId || index} className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-white">{item.ticketName}</p>
                              <p className="text-sm text-gray-400">
                                Số lượng: {item.quantity}
                              </p>
                            </div>
                            <p className="font-semibold text-white">
                              {item.subtotal.toLocaleString()}₫
                            </p>
                          </div>
                        ))}
                      </>
                    ) : legacyTicketType ? (
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-white">{legacyTicketType}</p>
                          <p className="text-sm text-gray-400">
                            Số lượng: {legacyQuantity}
                          </p>
                        </div>
                        <p className="font-semibold text-white">
                          {(totalPrice / legacyQuantity).toLocaleString()}₫
                        </p>
                      </div>
                    ) : null}
                    <div className="pt-3 border-t border-gray-700">
                      <div className="flex justify-between mb-2 text-sm">
                        <span className="text-gray-400">Tạm tính</span>
                        <span className="text-white">
                          {totalPrice.toLocaleString()}₫
                        </span>
                      </div>
                      <div className="flex justify-between mb-2 text-sm">
                        <span className="text-gray-400">Phí dịch vụ</span>
                        <span className="text-white">0₫</span>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-gray-700">
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-white">
                          Tổng cộng
                        </span>
                        <span className="text-2xl font-bold text-green-500">
                          {totalPrice.toLocaleString()}₫
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <RippleButton
                    onClick={handlePayment}
                    disabled={loading}
                    className="flex items-center justify-center w-full gap-2 py-4 font-bold text-white transition-all duration-300 shadow-lg bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30 hover:shadow-green-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 rounded-full border-white/30 border-t-white animate-spin"></div>
                        Đang xử lý...
                      </>
                    ) : (
                      <>
                        <Shield className="w-5 h-5" />
                        Xác nhận thanh toán
                      </>
                    )}
                  </RippleButton>
                  <RippleButton
                    onClick={() => navigate(-1)}
                    className="w-full py-3 font-semibold text-white transition-all duration-300 bg-gray-800 hover:bg-gray-700 rounded-xl"
                  >
                    Quay lại
                  </RippleButton>
                </div>

                {/* Terms */}
                <div className="space-y-1 text-xs text-center text-gray-500">
                  <p>
                    Bằng việc nhấn "Xác nhận thanh toán", bạn đồng ý với{" "}
                    <a href="#" className="text-green-500 hover:underline">
                      Điều khoản sử dụng
                    </a>{" "}
                    và{" "}
                    <a href="#" className="text-green-500 hover:underline">
                      Chính sách bảo mật
                    </a>{" "}
                    của TicketBox.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Payment;
