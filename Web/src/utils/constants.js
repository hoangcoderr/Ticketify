// App Configuration
export const APP_CONFIG = {
  NAME: "Ticketify",
  VERSION: "1.0.0",
  API_BASE_URL:
    import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  ENVIRONMENT: import.meta.env.MODE || "development",
};

// Event Types
export const EVENT_TYPES = {
  MUSIC: "music",
  THEATER: "theater",
  SPORTS: "sports",
  OTHER: "other",
};

// Event Type Configurations
export const EVENT_TYPE_CONFIG = {
  [EVENT_TYPES.MUSIC]: {
    id: "music",
    name: "Nhạc sống",
    icon: "🎵",
    color: "#ff6b9d",
  },
  [EVENT_TYPES.THEATER]: {
    id: "theater",
    name: "Sân khấu & Nghệ thuật",
    icon: "🎭",
    color: "#ffa726",
  },
  [EVENT_TYPES.SPORTS]: {
    id: "sports",
    name: "Thể thao",
    icon: "⚽",
    color: "#4caf50",
  },
  [EVENT_TYPES.OTHER]: {
    id: "other",
    name: "Khác",
    icon: "🎪",
    color: "#9c27b0",
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  EVENTS: "/events",
  EVENTS_SEARCH: "/events/search", // Search events with filters
  EVENTS_TRENDING: "/events/trending",
  EVENTS_WEEKEND: "/events/weekend",
  EVENTS_LATEST: "/events/latest",
  EVENTS_RANDOM: "/events/random",
  FEATURED_EVENTS: "/events/featured",
  EVENT_DETAIL: (id) => `/events/${id}`,
  EVENT_CREATE: "/events", // POST - Create new event (multipart/form-data)
  EVENT_UPDATE: (id) => `/events/${id}`, // PUT - Update event
  EVENT_DELETE: (id) => `/events/${id}`, // DELETE - Delete event
  EVENT_ADD_IMAGES: (eventId) => `/events/${eventId}/images`, // POST - Add images to event
  EVENT_SUBMIT_FOR_REVIEW: (eventId) => `/events/${eventId}/submit-for-review`, // PUT - Submit event for review
  EVENT_APPROVE: (eventId) => `/events/${eventId}/approve`, // PUT - Approve event (admin)
  EVENT_REJECT: (eventId) => `/events/${eventId}/reject`, // PUT - Reject event (admin)
  EVENT_CATEGORIES: "/events/categories", // GET/POST - Categories
  EVENT_VENUES: "/events/venues", // GET/POST - Venues
  EVENT_SESSIONS: (eventId) => `/events/${eventId}/sessions`, // POST - Create session
  EVENT_SESSION_DETAIL: (sessionId) => `/events/sessions/${sessionId}`, // GET - Get session
  CATEGORIES: {
    GET_ALL: "/events/categories",
    CREATE: "/events/categories",
    UPDATE: (id) => `/events/categories/${id}`,
    DELETE: (id) => `/events/categories/${id}`,
  },
  VENUES: {
    GET_ALL: "/events/venues",
    CREATE: "/events/venues",
    UPDATE: (id) => `/events/venues/${id}`,
    DELETE: (id) => `/events/venues/${id}`,
  },
  SESSIONS: {
    GET_BY_EVENT: (eventId) => `/events/${eventId}/sessions`,
    CREATE: (eventId) => `/events/${eventId}/sessions`,
    GET: (sessionId) => `/events/sessions/${sessionId}`,
    UPDATE: (sessionId) => `/events/sessions/${sessionId}`,
    DELETE: (sessionId) => `/events/sessions/${sessionId}`,
  },
  TICKET_TYPES: {
    GET_ALL: "/ticket-types",
    CREATE: "/ticket-types",
    GET: (id) => `/ticket-types/${id}`,
    UPDATE: (id) => `/ticket-types/${id}`,
    ADJUST_QUANTITY: (id) => `/ticket-types/${id}/quantity`,
    GET_BY_EVENT: (eventId) => `/ticket-types/event/${eventId}`,
    GET_BY_SESSION: (sessionId) => `/ticket-types/session/${sessionId}`,
    DELETE: (id) => `/ticket-types/${id}`,
  },
  ORDERS: {
    CREATE: "/orders",
    GET_BY_ID: (orderId) => `/orders/${orderId}`,
    CANCEL: (orderId) => `/orders/${orderId}/cancel`,
  },
  PAYMENTS: {
    CREATE: "/payments/create",
    GET_BY_ID: (paymentId) => `/payments/${paymentId}`,
    GET_BY_REFERENCE: (reference) => `/payments/reference/${reference}`,
    GET_BY_ORDER: (orderId) => `/payments/order/${orderId}`,
    CANCEL: (paymentId) => `/payments/${paymentId}/cancel`,
  },
  PAYOUTS: {
    REQUEST: "/payments/payouts/request",
    ORGANIZER_LIST: "/payments/payouts/organizers/me",
    ADMIN_LIST: "/payments/payouts",
    UPDATE_STATUS: (payoutRequestId) =>
      `/payments/payouts/${payoutRequestId}/status`,
  },
  RESERVATIONS: {
    GET_ALL: "/reservations",
    CREATE: "/reservations",
    GET: (groupId) => `/reservations/${groupId}`,
    GET_BY_USER: (userId) => `/reservations/users/${userId}/active`,
    CANCEL: (groupId) => `/reservations/${groupId}/cancel`,
    CONVERT: (groupId) => `/reservations/${groupId}/convert`,
    EXPIRE: "/reservations/expire",
  },
  TICKETS_ADMIN: {
    GET_ALL: "/tickets",
    GET: (id) => `/tickets/${id}`,
    GET_BY_USER: (userId) => `/tickets/users/${userId}`,
    GET_BY_ORDER: (orderId) => `/tickets/orders/${orderId}`,
    REFUND: "/tickets/refund",
    GET_INFO: (id) => `/tickets/${id}/info`,
    QR_CODE: {
      GET: (id) => `/tickets/${id}/qr-code`,
      GENERATE: (id) => `/tickets/${id}/qr-code`,
    },
  },
  TICKET_SCANS: {
    SCAN: "/ticket-scans/",
    GET_TICKET_HISTORY: (ticketId) => `/ticket-scans/tickets/${ticketId}`,
    GET_EVENT_HISTORY: (eventId) => `/ticket-scans/events/${eventId}`,
  },
  ORDERS: {
    GET_ALL: "/orders",
    GET: (orderId) => `/orders/${orderId}`,
    CREATE: "/orders",
  },
  ORGANIZERS: {
    CREATE: "/events/organizers",
    GET_BY_USER: (userId) => `/events/organizers/user/${userId}`,
    GET: (id) => `/events/organizers/${id}`,
    UPDATE: (id) => `/events/organizers/${id}`,
    DELETE: (id) => `/events/organizers/${id}`,
    LIST: "/events/organizers",
  },
  BOOKING: "/booking",
  TICKETS: {
    GET_BY_USER: (userId) => `/tickets/users/${userId}`,
    GET_BY_ORDER: (orderId) => `/tickets/orders/${orderId}`,
    GET_DETAIL: (id) => `/tickets/${id}`,
    GET_INFO: (id) => `/tickets/${id}/info`,
    REFUND: "/tickets/refund",
    QR_CODE: (id) => `/tickets/${id}/qr-code`,
    // Legacy endpoints (for backward compatibility)
    MY_TICKETS: "/tickets/my-tickets",
    TICKET_DETAIL: (id) => `/tickets/${id}`,
    CANCEL_TICKET: (id) => `/tickets/${id}/cancel`,
    DOWNLOAD_TICKET: (id) => `/tickets/${id}/download`,
  },
    AUTH: {
      LOGIN: "/users/auth/login",
      REGISTER: "/users/auth/signup",
      PROFILE: "/auth/profile",
      GOOGLE_CALLBACK: "/users/auth/oauth2/google/callback", // New
      GOOGLE_TOKEN: "/users/auth/oauth2/google", // Alternative
    },
  USERS: {
    GET_BY_ID: (userId) => `/users/getUserById/${userId}`,
    GET_BY_EMAIL: (email) => `/users/getUserByEmail/${email}`,
    GET_BY_PHONE: (phone) => `/users/getUserByPhone/${phone}`,
    UPDATE: (userId) => `/users/updateUser/${userId}`,
    SEARCH: "/users/search", // GET - Search users with query params
    SEARCH_USERS: "/users/searchUsers", // Alternative endpoint
    GET_ALL: "/users/getUsers", // GET - Get all users (admin)
    GET_PAGINATED: "/users/getUsersPaginated", // GET - Get users with pagination
  },
};

// UI Constants
export const UI_CONSTANTS = {
  MAX_EVENTS_PER_SECTION: 6,
  SLIDER_AUTOPLAY_DELAY: 5000,
  DEBOUNCE_DELAY: 300,
  ANIMATION_DURATION: 300,
};

// Google OAuth Configuration
export const GOOGLE_OAUTH_CONFIG = {
  CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || "170863518585-k1i3jogni4jh3m847c3a6mjdr64inomi.apps.googleusercontent.com",
  REDIRECT_URI: import.meta.env.VITE_GOOGLE_REDIRECT_URI || "http://localhost:3000/auth/google/callback",
  SCOPE: "profile email",
  RESPONSE_TYPE: "code",
  ACCESS_TYPE: "offline",
  PROMPT: "consent",
};

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

// Image paths - ảnh chính cho slider
export const EVENT_IMAGES = {
  IMAGE_1: new URL(
    "../assets/images/events/cfa9510b1f648451290e0cf57b6fd548.jpg",
    import.meta.url
  ).href,
  IMAGE_2: new URL(
    "../assets/images/events/d3d41b377ea3d9a3cd18177d656516d7.jpg",
    import.meta.url
  ).href,
  IMAGE_3: new URL(
    "../assets/images/events/0cd025b035cb58dfe10a28830f5e5ea5.jpg",
    import.meta.url
  ).href,
  IMAGE_4: new URL(
    "../assets/images/events/bb7cfbb88800ba2d163770a107dbefcf.jpg",
    import.meta.url
  ).href,
  PLACEHOLDER: "https://via.placeholder.com/400x300/666/fff?text=No+Image",
};

// Ảnh cho sự kiện đặc biệt - sử dụng ảnh mới
export const SPECIAL_EVENT_IMAGES = {
  SPECIAL_1: new URL(
    "../assets/images/events/0ad9303b0d3437bcd292f8ed8d5240f3.jpg",
    import.meta.url
  ).href,
  SPECIAL_2: new URL(
    "../assets/images/events/578d016dc7517ff4495e6306d09ff1b9.jpeg",
    import.meta.url
  ).href,
  SPECIAL_3: new URL(
    "../assets/images/events/5927d04c7ace493a8337818587dcc9a5.jpeg",
    import.meta.url
  ).href,
  SPECIAL_4: new URL(
    "../assets/images/events/9bc4657feeb049a9674a9767bffe5751.jpg",
    import.meta.url
  ).href,
  PLACEHOLDER: "https://via.placeholder.com/200x300/666/fff?text=Special+Event",
};

// Routes
export const ROUTES = {
  HOME: "/",
  SEARCH: "/search",
  EVENT_DETAIL: (id) => `/event/${id}`,
  BOOKING: (id) => `/booking/${id}`,
  MY_TICKETS: "/my-tickets",
  PROFILE: "/profile",
  LOGIN: "/login",
  REGISTER: "/register",
};
