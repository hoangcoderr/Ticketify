import { QrCode } from "lucide-react";

// Payment methods configuration - chỉ hỗ trợ quét mã QR
export const PAYMENT_METHODS = [
  {
    id: "qr_code",
    name: "Quét mã QR",
    icon: QrCode,
    description: "Thanh toán nhanh qua MoMo, ZaloPay, VNPay",
    color: "orange",
  },
];

// Calculate service fee
export const calculateServiceFee = (totalPrice) => {
  // Currently free, but can be changed later
  return 0;
};

// Calculate total amount with fees
export const calculateTotalAmount = (subtotal, serviceFee = 0) => {
  return subtotal + serviceFee;
};

// Validate payment form
export const validatePaymentForm = (formData) => {
  const errors = {};

  // Validate full name
  if (!formData.fullName || formData.fullName.trim() === "") {
    errors.fullName = "Vui lòng nhập họ và tên";
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formData.email || formData.email.trim() === "") {
    errors.email = "Vui lòng nhập email";
  } else if (!emailRegex.test(formData.email)) {
    errors.email = "Email không hợp lệ";
  }

  // Validate phone
  const phoneRegex = /^(0|\+84)[0-9]{9}$/;
  if (!formData.phone || formData.phone.trim() === "") {
    errors.phone = "Vui lòng nhập số điện thoại";
  } else if (!phoneRegex.test(formData.phone.replace(/\s/g, ""))) {
    errors.phone = "Số điện thoại không hợp lệ";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// Process payment (mock function)
export const processPayment = async (paymentData) => {
  // Simulate API call
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate success
      const success = Math.random() > 0.1; // 90% success rate

      if (success) {
        resolve({
          success: true,
          transactionId: `TXN${Date.now()}`,
          message: "Thanh toán thành công",
        });
      } else {
        reject({
          success: false,
          message: "Thanh toán thất bại. Vui lòng thử lại.",
        });
      }
    }, 2000);
  });
};

// Create order object
// Supports both new format (orderItems) and legacy format (ticketType, quantity)
export const createOrderData = (
  event,
  orderItems, // Array of { ticketId, ticketName, quantity, price, subtotal, sessionId? }
  totalPrice,
  totalTickets,
  formData,
  paymentMethod
) => {
  // Backward compatibility: if orderItems is not an array, treat as legacy format
  let items = [];
  if (Array.isArray(orderItems) && orderItems.length > 0) {
    items = orderItems;
  } else {
    // Legacy format - this should not happen with new code, but kept for safety
    const legacyTicketType = arguments[1]; // ticketType in old signature
    const legacyQuantity = arguments[2]; // quantity in old signature
    if (legacyTicketType && legacyQuantity) {
      items = [{
        ticketId: "legacy",
        ticketName: legacyTicketType,
        quantity: legacyQuantity,
        price: totalPrice / legacyQuantity,
        subtotal: totalPrice,
      }];
    }
  }

  return {
    orderId: `ORD${Date.now()}`,
    event: {
      id: event.id,
      title: event.title,
      image: event.image || event.mainImageUrl,
      date: event.date,
      time: event.time,
      location: event.location || event.venue?.fullAddress || event.venue?.name,
    },
    items: items, // Array of order items
    ticket: items.length === 1 ? { // Keep legacy ticket field for backward compatibility
      type: items[0].ticketName,
      quantity: items[0].quantity,
      unitPrice: items[0].price,
      totalPrice: items[0].subtotal,
    } : null,
    totalTickets: totalTickets || items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: totalPrice,
    customer: {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      notes: formData.notes,
    },
    payment: {
      method: paymentMethod,
      status: "pending",
    },
    createdAt: new Date().toISOString(),
  };
};

// Save order to localStorage
export const saveOrderToLocalStorage = (orderData) => {
  try {
    const orders = JSON.parse(localStorage.getItem("ticketbox_orders") || "[]");
    orders.push(orderData);
    localStorage.setItem("ticketbox_orders", JSON.stringify(orders));
    return true;
  } catch (error) {
    console.error("Error saving order:", error);
    return false;
  }
};

// Get orders from localStorage
export const getOrdersFromLocalStorage = () => {
  try {
    return JSON.parse(localStorage.getItem("ticketbox_orders") || "[]");
  } catch (error) {
    console.error("Error getting orders:", error);
    return [];
  }
};

// Format order summary
export const formatOrderSummary = (
  ticketType,
  quantity,
  unitPrice,
  totalPrice
) => {
  return {
    items: [
      {
        label: ticketType,
        quantity,
        unitPrice,
        subtotal: totalPrice,
      },
    ],
    subtotal: totalPrice,
    serviceFee: calculateServiceFee(totalPrice),
    total: calculateTotalAmount(totalPrice, calculateServiceFee(totalPrice)),
  };
};
