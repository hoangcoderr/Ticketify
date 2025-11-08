import { CreditCard, Wallet, Building2, QrCode } from "lucide-react";

// Payment methods configuration
export const PAYMENT_METHODS = [
  {
    id: "credit_card",
    name: "Thẻ tín dụng/Ghi nợ",
    icon: CreditCard,
    description: "Visa, Mastercard, JCB",
    color: "blue",
  },
  {
    id: "e_wallet",
    name: "Ví điện tử",
    icon: Wallet,
    description: "MoMo, ZaloPay, VNPay",
    color: "purple",
  },
  {
    id: "bank_transfer",
    name: "Chuyển khoản ngân hàng",
    icon: Building2,
    description: "Internet Banking",
    color: "green",
  },
  {
    id: "qr_code",
    name: "Quét mã QR",
    icon: QrCode,
    description: "Thanh toán nhanh",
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
export const createOrderData = (
  event,
  ticketType,
  quantity,
  totalPrice,
  formData,
  paymentMethod
) => {
  return {
    orderId: `ORD${Date.now()}`,
    event: {
      id: event.id,
      title: event.title,
      image: event.image,
      date: event.date,
      time: event.time,
      location: event.location,
    },
    ticket: {
      type: ticketType,
      quantity,
      unitPrice: totalPrice / quantity,
      totalPrice,
    },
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
