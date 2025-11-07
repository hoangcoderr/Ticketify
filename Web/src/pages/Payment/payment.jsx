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
} from "lucide-react";
import { getCurrentUser, getUserFullInfo } from "../../services/authService";
import {
  PAYMENT_METHODS,
  validatePaymentForm,
  processPayment,
  createOrderData,
  saveOrderToLocalStorage,
} from "../../utils/paymentHelpers";
import backgroundImage from "../../assets/background.jpg";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [showSuccess, setShowSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const { event, ticketType, quantity, totalPrice } = location.state || {};

  // Get current user from auth service
  const currentUser = getCurrentUser();
  const userFullInfo = currentUser ? getUserFullInfo(currentUser.email) : null;

  const [formData, setFormData] = useState({
    fullName: userFullInfo?.fullName || "",
    email: userFullInfo?.email || currentUser?.email || "",
    phone: userFullInfo?.phone || "",
    notes: "",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });

    if (!event || !ticketType || !quantity) {
      navigate("/");
    }
  }, [event, ticketType, quantity, navigate]);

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
      // Create order data
      const orderData = createOrderData(
        event,
        ticketType,
        quantity,
        totalPrice,
        formData,
        paymentMethod
      );

      // Process payment
      const result = await processPayment(orderData);

      if (result.success) {
        // Save to localStorage
        saveOrderToLocalStorage({
          ...orderData,
          payment: {
            ...orderData.payment,
            status: "completed",
            transactionId: result.transactionId,
          },
        });

        // Show success
        setShowSuccess(true);

        // Redirect after 3 seconds
        setTimeout(() => {
          navigate("/my-tickets", {
            state: { paymentSuccess: true },
          });
        }, 3000);
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert(
        error.message ||
          "Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại!"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return null;
  }

  // Success Modal
  if (showSuccess) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 font-['Inter',sans-serif]">
        <div className="max-w-md space-y-6 text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/20 animate-pulse">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
          <h2 className="text-3xl font-bold text-white">
            Thanh toán thành công!
          </h2>
          <p className="text-gray-400">
            Vé của bạn đã được xác nhận. Chúng tôi đã gửi thông tin chi tiết qua
            email.
          </p>
          <div className="flex items-center justify-center gap-2 text-green-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
            <p className="text-sm">Đang chuyển hướng...</p>
          </div>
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
                <h2 className="flex items-center gap-2 mb-6 text-xl font-bold text-white">
                  <User className="w-5 h-5 text-green-500" />
                  Thông tin người mua
                </h2>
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
                      className="w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Nhập họ và tên"
                    />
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
                        className="w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="email@example.com"
                      />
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
                        className="w-full px-4 py-3 text-white placeholder-gray-500 transition-all border rounded-lg border-gray-700/50 bg-gray-950/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder="0912345678"
                      />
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
              </div>

              {/* Payment Method */}
              <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                <h2 className="flex items-center gap-2 mb-6 text-xl font-bold text-white">
                  <Wallet className="w-5 h-5 text-green-500" />
                  Phương thức thanh toán
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const isSelected = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        onClick={() => setPaymentMethod(method.id)}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                          isSelected
                            ? "border-green-500 bg-green-500/15 shadow-lg shadow-green-500/20"
                            : "border-gray-700/50 bg-gray-950/60 backdrop-blur-sm hover:border-gray-600"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <div
                            className={`p-2 rounded-lg ${
                              isSelected ? "bg-green-500/20" : "bg-gray-800/50"
                            }`}
                          >
                            <Icon
                              className={`w-5 h-5 ${
                                isSelected ? "text-green-500" : "text-gray-400"
                              }`}
                            />
                          </div>
                          <div className="flex-1">
                            <p
                              className={`font-semibold ${
                                isSelected ? "text-white" : "text-gray-300"
                              }`}
                            >
                              {method.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {method.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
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
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-white">{ticketType}</p>
                        <p className="text-sm text-gray-400">
                          Số lượng: {quantity}
                        </p>
                      </div>
                      <p className="font-semibold text-white">
                        {(totalPrice / quantity).toLocaleString()}₫
                      </p>
                    </div>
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
