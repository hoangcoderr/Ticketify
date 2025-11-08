// Ticket types configuration
export const TICKET_TYPES_CONFIG = (basePrice) => [
  {
    id: "vip",
    name: "VIP",
    price: basePrice * 3,
    available: 50,
    benefits: [
      "Ghế ngồi hàng đầu",
      "Quà tặng độc quyền",
      "Gặp gỡ nghệ sĩ",
      "Ưu tiên vào cổng",
    ],
    color: "yellow",
  },
  {
    id: "standard",
    name: "Tiêu chuẩn",
    price: basePrice,
    available: 200,
    benefits: ["Ghế ngồi tiêu chuẩn", "Xem trọn vẹn chương trình"],
    color: "green",
  },
  {
    id: "early_bird",
    name: "Early Bird",
    price: basePrice * 0.8,
    available: 30,
    benefits: ["Giảm giá 20%", "Đặt trước ưu đãi", "Ghế ngồi tốt"],
    color: "blue",
    badge: "Giảm 20%",
  },
];

// Constants
export const MAX_TICKETS_PER_ORDER = 10;
export const MIN_TICKETS_PER_ORDER = 1;

// Calculate total price from selected tickets
export const calculateTotalPrice = (selectedTickets, ticketTypes) => {
  return ticketTypes.reduce((total, ticket) => {
    const quantity = selectedTickets[ticket.id] || 0;
    return total + ticket.price * quantity;
  }, 0);
};

// Calculate total number of tickets
export const calculateTotalTickets = (selectedTickets) => {
  return Object.values(selectedTickets).reduce(
    (sum, quantity) => sum + quantity,
    0
  );
};

// Update ticket quantity
export const updateTicketQuantity = (
  selectedTickets,
  ticketId,
  change,
  maxQuantity = MAX_TICKETS_PER_ORDER
) => {
  const currentQuantity = selectedTickets[ticketId] || 0;
  const newQuantity = Math.max(
    0,
    Math.min(maxQuantity, currentQuantity + change)
  );

  if (newQuantity === 0) {
    const { [ticketId]: _, ...rest } = selectedTickets;
    return rest;
  }

  return {
    ...selectedTickets,
    [ticketId]: newQuantity,
  };
};

// Validate ticket selection
export const validateTicketSelection = (selectedTickets) => {
  const totalTickets = calculateTotalTickets(selectedTickets);

  if (totalTickets === 0) {
    return {
      isValid: false,
      message: "Vui lòng chọn ít nhất 1 vé!",
    };
  }

  if (totalTickets > MAX_TICKETS_PER_ORDER) {
    return {
      isValid: false,
      message: `Số lượng vé tối đa là ${MAX_TICKETS_PER_ORDER}!`,
    };
  }

  return {
    isValid: true,
    message: "",
  };
};

// Create order details from selected tickets
export const createOrderDetails = (selectedTickets, ticketTypes, event) => {
  const tickets = Object.entries(selectedTickets).map(
    ([ticketId, quantity]) => {
      const ticket = ticketTypes.find((t) => t.id === ticketId);
      return {
        ticketId,
        ticketName: ticket.name,
        quantity,
        price: ticket.price,
        subtotal: ticket.price * quantity,
      };
    }
  );

  return {
    event,
    tickets,
    totalPrice: calculateTotalPrice(selectedTickets, ticketTypes),
    totalTickets: calculateTotalTickets(selectedTickets),
  };
};

// Get ticket availability status
export const getTicketAvailabilityStatus = (available) => {
  if (available === 0) {
    return {
      status: "sold_out",
      message: "Hết vé",
      color: "red",
    };
  }

  if (available < 10) {
    return {
      status: "limited",
      message: `Chỉ còn ${available} vé`,
      color: "orange",
    };
  }

  return {
    status: "available",
    message: `Còn ${available} vé`,
    color: "green",
  };
};

// Calculate discount amount
export const calculateDiscountAmount = (originalPrice, discountPrice) => {
  return originalPrice - discountPrice;
};

// Calculate discount percentage
export const calculateDiscountPercentage = (originalPrice, discountPrice) => {
  return Math.round(((originalPrice - discountPrice) / originalPrice) * 100);
};

// Format ticket type for display
export const formatTicketTypeDisplay = (ticket) => {
  return {
    ...ticket,
    formattedPrice: ticket.price.toLocaleString() + "₫",
    availability: getTicketAvailabilityStatus(ticket.available),
  };
};
