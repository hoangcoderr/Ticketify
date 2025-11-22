import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Calendar,
  Image as ImageIcon,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  FileText,
  PlusCircle,
  ClipboardList,
  BarChart3,
  Wallet,
  Banknote,
  RefreshCw,
} from "lucide-react";
import { getCurrentUser, isAuthenticated } from "../../services/authService";
import {
  createEvent,
  getCategories,
  getVenues,
  getOrganizersByUserId,
  createOrganizer,
  getAllEvents,
  getTicketTypesByEvent,
  createVenue,
  addEventImages,
} from "../../services/adminService";
import {
  requestPayout,
  getOrganizerPayouts,
} from "../../services/payoutService";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
const CreateEvent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("create");

  // Form data
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    venueId: "",
    organizerId: "",
    confirmationMessage: "Cảm ơn bạn đã đăng ký sự kiện!",
  });

  // Organizer form (for creating new organizer)
  const [organizerForm, setOrganizerForm] = useState({
    organizerName: "",
    organizerDescription: "",
    contactEmail: "",
    contactPhone: "",
  bankAccountHolder: "",
  bankAccountNumber: "",
  bankName: "",
  bankBranch: "",
  });

  // Options
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [organizers, setOrganizers] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [loadingOrganizers, setLoadingOrganizers] = useState(false);

  // Image preview
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  
  // Additional images (gallery)
  const [additionalImages, setAdditionalImages] = useState([]);
  const [additionalImagePreviews, setAdditionalImagePreviews] = useState([]);

  // UI states
  const [showOrganizerModal, setShowOrganizerModal] = useState(false);
  const [creatingOrganizer, setCreatingOrganizer] = useState(false);
  const [showVenueModal, setShowVenueModal] = useState(false);
  const [venueModalTab, setVenueModalTab] = useState("pick"); // pick | create
  const [venueSearch, setVenueSearch] = useState("");
  const [creatingVenue, setCreatingVenue] = useState(false);
  const [venueForm, setVenueForm] = useState({
    name: "",
    description: "",
    venueName: "",
    province: "",
    district: "",
    ward: "",
    streetAddress: "",
    latitude: "",
    longitude: "",
  });

  // Validation errors
  const [errors, setErrors] = useState({});
const [requiresOrganizer, setRequiresOrganizer] = useState(false);

  // My data (from API)
  const [loadingMyEvents, setLoadingMyEvents] = useState(false);
  const [myEvents, setMyEvents] = useState([]);
  const [loadingMyTickets, setLoadingMyTickets] = useState(false);
  const [myTicketTypes, setMyTicketTypes] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loadingPayouts, setLoadingPayouts] = useState(false);
  const [payoutError, setPayoutError] = useState("");
  const [payoutStatusFilter, setPayoutStatusFilter] = useState("ALL");
  const [payoutPagination, setPayoutPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    totalItems: 0,
  });
  const [payoutPage, setPayoutPage] = useState(0);
  const [requestingEventId, setRequestingEventId] = useState(null);
  const formatCurrency = (amount, currency = "VND") => {
    const safeValue =
      typeof amount === "number" ? amount : Number(amount) || 0;
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency,
    }).format(safeValue);
  };

  const getTicketQuantity = (ticket) => {
    const fields = [
      "totalQuantity",
      "quantity",
      "capacity",
      "availableQuantity",
      "remainingQuantity",
      "limit",
      "maxQuantity",
    ];
    for (const field of fields) {
      const value = ticket[field];
      if (typeof value === "number" && !Number.isNaN(value)) {
        return value;
      }
    }
    return null;
  };

  const getTicketPrice = (ticket) => {
    const fields = ["price", "ticketPrice", "amount", "sellPrice", "faceValue"];
    for (const field of fields) {
      const value = ticket[field];
      if (typeof value === "number" && !Number.isNaN(value)) {
        return value;
      }
    }
    return null;
  };

  const ticketQuantityInfo = useMemo(() => {
    let totalQuantity = 0;
    let hasQuantity = false;

    myTicketTypes.forEach((ticket) => {
      const qty = getTicketQuantity(ticket);
      if (typeof qty === "number" && qty > 0) {
        totalQuantity += qty;
        hasQuantity = true;
      }
    });

    return { totalQuantity, hasQuantity };
  }, [myTicketTypes]);

  const revenueInfo = useMemo(() => {
    let revenue = 0;
    let hasRevenue = false;

    myTicketTypes.forEach((ticket) => {
      const qty = getTicketQuantity(ticket);
      const price = getTicketPrice(ticket);

      if (typeof price === "number" && price > 0) {
        if (typeof qty === "number" && qty > 0) {
          revenue += price * qty;
          hasRevenue = true;
        }
      }
    });

    return { revenue, hasRevenue };
  }, [myTicketTypes, ticketQuantityInfo]);

  const eventsDisplay = loadingMyEvents
    ? { label: "Đang tải...", numeric: null }
    : { label: myEvents.length.toLocaleString("vi-VN"), numeric: myEvents.length };

  const ticketTypeDisplay = loadingMyTickets
    ? { label: "Đang tải...", numeric: null }
    : { label: myTicketTypes.length.toLocaleString("vi-VN"), numeric: myTicketTypes.length };

  const ticketsDisplay = loadingMyTickets
    ? { label: "Đang tải...", numeric: null, isEstimated: false }
    : ticketQuantityInfo.hasQuantity
    ? {
        label: ticketQuantityInfo.totalQuantity.toLocaleString("vi-VN"),
        numeric: ticketQuantityInfo.totalQuantity,
        isEstimated: false,
      }
    : myTicketTypes.length > 0
    ? {
        label: `~${(myTicketTypes.length * 100).toLocaleString("vi-VN")}`,
        numeric: myTicketTypes.length * 100,
        isEstimated: true,
      }
    : { label: "0", numeric: 0, isEstimated: false };

  const revenueDisplay = loadingMyTickets
    ? { label: "Đang tải...", numeric: null, isEstimated: false }
    : revenueInfo.hasRevenue
    ? {
        label: formatCurrency(revenueInfo.revenue),
        numeric: revenueInfo.revenue,
        isEstimated: false,
      }
    : {
        label: "—",
        numeric: 0,
        isEstimated: true,
      };

  const summaryCards = useMemo(() => {
    return [
      {
        title: "Sự kiện của bạn",
        value: eventsDisplay.label,
        description: "Tổng số sự kiện do bạn tạo",
        color: "from-green-500 to-emerald-600",
        icon: Calendar,
      },
      {
        title: "Gói vé",
        value: ticketTypeDisplay.label,
        description: "Các gói vé bạn đã cấu hình",
        color: "from-blue-500 to-indigo-600",
        icon: ClipboardList,
      },
      {
        title: "Vé ước tính",
        value: ticketsDisplay.label,
        description: ticketsDisplay.numeric && !ticketsDisplay.isEstimated
          ? "Số vé theo cấu hình hiện tại"
          : "Ước tính dựa trên số gói vé",
        color: "from-purple-500 to-violet-600",
        icon: PlusCircle,
      },
      {
        title: "Doanh thu tiềm năng",
        value: revenueDisplay.label,
        description: revenueDisplay.numeric && !revenueDisplay.isEstimated
          ? "Doanh thu tối đa theo cấu hình vé"
          : "Sẽ hiển thị khi đầy đủ giá & số lượng vé",
        color: "from-orange-500 to-amber-600",
        icon: BarChart3,
      },
    ];
  }, [
    eventsDisplay,
    ticketTypeDisplay,
    ticketsDisplay,
    revenueDisplay,
  ]);

  const revenueBreakdown = useMemo(() => {
    const categoryMap = new Map();

    myTicketTypes.forEach((ticket) => {
      const key = (ticket._eventCategory || "khac").toString().toLowerCase();
      const current = categoryMap.get(key) || {
        category: key,
        events: new Set(),
        tickets: 0,
        revenue: 0,
      };

      current.events.add(ticket._eventId || ticket.eventId || ticket._eventTitle);

      const qty = getTicketQuantity(ticket);
      if (typeof qty === "number" && qty > 0) {
        current.tickets += qty;
      }

      const price = getTicketPrice(ticket);
      if (typeof qty === "number" && qty > 0 && typeof price === "number" && price > 0) {
        current.revenue += price * qty;
      }

      categoryMap.set(key, current);
    });

    return Array.from(categoryMap.values())
      .map((item) => ({
        category: item.category,
        events: item.events.size,
        tickets: item.tickets,
        revenue: item.revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [myTicketTypes]);

const eligibleEvents = useMemo(() => {
  return myEvents.filter(
    (event) => (event.status || "").toUpperCase() === "COMPLETED"
  );
}, [myEvents]);

const activePayoutEventIds = useMemo(() => {
  return new Set(
    (payouts || [])
      .filter((payout) =>
        ["PENDING", "PROCESSING"].includes(
          (payout?.status || "").toUpperCase()
        )
      )
      .map((payout) => payout.eventId)
      .filter(Boolean)
  );
}, [payouts]);

const hasMorePayoutPages =
  payoutPagination.totalPages > payoutPage + 1;

const hasOrganizer = organizers.length > 0;
const primaryOrganizer = hasOrganizer ? organizers[0] : null;
const organizerDisplayName =
  primaryOrganizer?.organizerName ||
  primaryOrganizer?.name ||
  "";
const payoutStatusOptions = [
  { value: "ALL", label: "Tất cả" },
  { value: "PENDING", label: "Chưa xử lý" },
  { value: "PROCESSING", label: "Đang xử lý" },
  { value: "COMPLETED", label: "Đã xử lý" },
  { value: "FAILED", label: "Thất bại" },
  { value: "CANCELLED", label: "Đã hủy" },
];
const payoutStatusConfig = {
  PENDING: {
    label: "Chưa xử lý",
    className: "bg-yellow-500/10 text-yellow-300 border border-yellow-500/30",
  },
  PROCESSING: {
    label: "Đang xử lý",
    className: "bg-blue-500/10 text-blue-300 border border-blue-500/30",
  },
  COMPLETED: {
    label: "Đã xử lý",
    className:
      "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30",
  },
  FAILED: {
    label: "Thất bại",
    className: "bg-red-500/10 text-red-300 border border-red-500/30",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "bg-gray-500/10 text-gray-300 border border-gray-500/30",
  },
  DEFAULT: {
    label: "Không xác định",
    className: "bg-gray-500/10 text-gray-200 border border-gray-500/30",
  },
};

const formatDateTime = (value) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("vi-VN", {
      hour12: false,
    });
  } catch (error) {
    return value;
  }
};

const renderPayoutStatusBadge = (status) => {
  const normalized = (status || "").toUpperCase();
  const config = payoutStatusConfig[normalized] || payoutStatusConfig.DEFAULT;
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
};

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate("/");
      return;
    }
  }, [navigate]);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  // Set initial tab from query param ?tab=events|tickets|revenue|create|payouts
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");
    if (tab && ["create", "events", "tickets", "revenue", "payouts"].includes(tab)) {
      setActiveTab(tab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  // Load "my events" and "my tickets" once we have organizers
  useEffect(() => {
    if (organizers.length > 0) {
      fetchMyEventsAndTickets().catch((e) =>
        console.error("Error loading my events/tickets:", e)
      );
    } else {
      // If no organizers, clear
      setMyEvents([]);
      setMyTicketTypes([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizers]);

  // Refresh events list when switching to "events" tab
  useEffect(() => {
    if (activeTab === "events" && organizers.length > 0) {
      fetchMyEventsAndTickets().catch((e) =>
        console.error("Error refreshing my events/tickets:", e)
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  useEffect(() => {
    if (!hasOrganizer) {
      setPayouts([]);
      setPayoutPagination({
        currentPage: 0,
        totalPages: 0,
        totalItems: 0,
      });
    }
  }, [hasOrganizer]);

  const loadInitialData = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate("/");
      return;
    }
     setCurrentUser(currentUser);

    setLoading(true);
    try {
      // Load categories, venues, and organizers in parallel
      await Promise.all([
        fetchCategories(),
        fetchVenues(),
        fetchOrganizers(currentUser.id),
      ]);
    } catch (err) {
      console.error("Error loading initial data:", err);
      setError("Không thể tải dữ liệu. Vui lòng thử lại!");
    } finally {
      setLoading(false);
    }
  };

const fetchMyEventsAndTickets = async () => {
  const organizerIds = organizers
    .map((o) => o.id || o.organizerId)
    .filter(Boolean);

  let mine = [];

  try {
    setLoadingMyEvents(true);
    const { events = [] } = await getAllEvents(0, 100);
    mine = events.filter((ev) =>
      organizerIds.includes(ev.organizerId || ev.organizer?.organizerId || ev.organizer?.id)
    );
    setMyEvents(mine);
  } catch (e) {
    console.error("fetchMyEvents error:", e);
    mine = [];
    setMyEvents([]);
  } finally {
    setLoadingMyEvents(false);
  }

  try {
    setLoadingMyTickets(true);
    const allTicketTypes = [];

    for (const ev of mine) {
      const eventId = ev.id || ev.eventId;
      if (!eventId) continue;
      try {
        const types = await getTicketTypesByEvent(eventId);
        (types || []).forEach((t) =>
          allTicketTypes.push({
            ...t,
            _eventTitle: ev.title || ev.eventTitle,
            _eventLocation: ev.address || ev.venue?.name || "",
            _eventCategory: ev.categoryName || ev.category || ev.categoryId || "khac",
            _eventId: eventId,
          })
        );
      } catch (inner) {
        console.warn("getTicketTypesByEvent failed for", eventId, inner);
      }
    }

    setMyTicketTypes(allTicketTypes);
  } catch (e) {
    console.error("fetchMyTickets error:", e);
    setMyTicketTypes([]);
  } finally {
    setLoadingMyTickets(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const cats = await getCategories();
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchVenues = async () => {
    try {
      setLoadingVenues(true);
      const vens = await getVenues();
      setVenues(Array.isArray(vens) ? vens : []);
    } catch (err) {
      console.error("Error fetching venues:", err);
      setVenues([]);
    } finally {
      setLoadingVenues(false);
    }
  };

  const fetchOrganizers = async (userId) => {
    try {
      setLoadingOrganizers(true);
      const orgs = await getOrganizersByUserId(userId);
    const normalizedOrgs = Array.isArray(orgs) ? orgs : [];
    setOrganizers(normalizedOrgs);

    const hasOrganizer = normalizedOrgs.length > 0;
    setRequiresOrganizer(!hasOrganizer);

    if (!hasOrganizer) {
      setShowOrganizerModal(true);
    } else {
      setShowOrganizerModal(false);
      setFormData((prev) => ({
        ...prev,
        organizerId:
          prev.organizerId ||
          normalizedOrgs[0].id ||
          normalizedOrgs[0].organizerId,
      }));
    }
    } catch (err) {
      console.error("Error fetching organizers:", err);
      setOrganizers([]);
    setRequiresOrganizer(true);
    setShowOrganizerModal(true);
    } finally {
      setLoadingOrganizers(false);
    }
  };

  const fetchPayouts = useCallback(
    async (pageToLoad = 0, { append = false } = {}) => {
      if (!hasOrganizer) return;
      setLoadingPayouts(true);
      setPayoutError("");
      try {
        const statusParam =
          payoutStatusFilter === "ALL" ? undefined : payoutStatusFilter;
        const data = await getOrganizerPayouts({
          status: statusParam,
          page: pageToLoad,
          size: 10,
        });
        const nextPayouts = data?.payouts || [];
        setPayoutPagination(
          data?.pagination || {
            currentPage: pageToLoad,
            totalPages: pageToLoad + 1,
            totalItems: nextPayouts.length,
          }
        );
        setPayoutPage(pageToLoad);
        setPayouts((prev) =>
          append && pageToLoad !== 0 ? [...prev, ...nextPayouts] : nextPayouts
        );
      } catch (err) {
        console.error("Error fetching payouts:", err);
        setPayoutError(
          err.message || "Không thể tải lịch sử lệnh rút tiền!"
        );
        if (!append || pageToLoad === 0) {
          setPayouts([]);
          setPayoutPagination({
            currentPage: 0,
            totalPages: 0,
            totalItems: 0,
          });
        }
      } finally {
        setLoadingPayouts(false);
      }
    },
    [hasOrganizer, payoutStatusFilter]
  );

  useEffect(() => {
    if (activeTab === "payouts" && hasOrganizer) {
      fetchPayouts(0);
    }
  }, [activeTab, hasOrganizer, fetchPayouts]);

  const handleRequestPayout = async (eventId) => {
    if (!eventId) return;
    setError("");
    setSuccess("");
    setRequestingEventId(eventId);
    try {
      await requestPayout(eventId);
      setSuccess("Đã gửi yêu cầu rút tiền. Vui lòng chờ admin xử lý!");
      fetchPayouts(0);
    } catch (err) {
      console.error("Error creating payout request:", err);
      setError(err.message || "Không thể tạo lệnh rút tiền. Vui lòng thử lại!");
    } finally {
      setRequestingEventId(null);
    }
  };

  const handleRefreshPayouts = () => {
    fetchPayouts(0);
  };

  const handleLoadMorePayouts = () => {
    fetchPayouts(payoutPage + 1, { append: true });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleOrganizerInputChange = (e) => {
    const { name, value } = e.target;
    setOrganizerForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          mainImage: "Vui lòng chọn file ảnh!",
        }));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          mainImage: "Kích thước file không được vượt quá 5MB!",
        }));
        return;
      }

      setMainImageFile(file);
      setErrors((prev) => ({
        ...prev,
        mainImage: "",
      }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setMainImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdditionalImagesChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;
    
    // Validate total number of images (max 10)
    if (additionalImages.length + files.length > 10) {
      setErrors((prev) => ({
        ...prev,
        additionalImages: "Tối đa 10 ảnh phụ!",
      }));
      return;
    }
    
    // Validate each file
    const validFiles = [];
    const newPreviews = [];
    
    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        continue;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        continue;
      }
      
      validFiles.push(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        if (newPreviews.length === validFiles.length) {
          setAdditionalImagePreviews((prev) => [...prev, ...newPreviews]);
        }
      };
      reader.readAsDataURL(file);
    }
    
    setAdditionalImages((prev) => [...prev, ...validFiles]);
    setErrors((prev) => ({
      ...prev,
      additionalImages: "",
    }));
  };

  const removeAdditionalImage = (index) => {
    setAdditionalImages((prev) => prev.filter((_, i) => i !== index));
    setAdditionalImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Vui lòng nhập tên sự kiện";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Vui lòng nhập mô tả";
    }
    if (!formData.categoryId) {
      newErrors.categoryId = "Vui lòng chọn danh mục";
    }
    if (!formData.venueId) {
      newErrors.venueId = "Vui lòng chọn địa điểm";
    }
    if (!formData.organizerId) {
      newErrors.organizerId = "Vui lòng chọn hoặc tạo đơn vị tổ chức";
    }
    if (!mainImageFile) {
      newErrors.mainImage = "Vui lòng chọn ảnh chính";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateOrganizer = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

  if (organizers.length > 0) {
    alert("Bạn chỉ có thể đăng ký một đơn vị tổ chức cho tài khoản này.");
    setShowOrganizerModal(false);
    return;
  }

    // Validate organizer form
    if (!organizerForm.organizerName.trim()) {
      alert("Vui lòng nhập tên ban tổ chức");
      return;
    }
    if (!organizerForm.contactEmail.trim()) {
      alert("Vui lòng nhập email liên hệ");
      return;
    }
  if (!organizerForm.bankAccountHolder.trim()) {
    alert("Vui lòng nhập tên chủ tài khoản ngân hàng");
    return;
  }
  if (!organizerForm.bankAccountNumber.trim()) {
    alert("Vui lòng nhập số tài khoản ngân hàng");
    return;
  }
  if (!organizerForm.bankName.trim()) {
    alert("Vui lòng nhập tên ngân hàng");
    return;
  }

    try {
      setCreatingOrganizer(true);
      const organizerData = {
        userId: currentUser.id,
        organizerName: organizerForm.organizerName,
        organizerDescription: organizerForm.organizerDescription || "",
        contactEmail: organizerForm.contactEmail,
        contactPhone: organizerForm.contactPhone || "",
      bankAccountHolder: organizerForm.bankAccountHolder,
      bankAccountNumber: organizerForm.bankAccountNumber,
      bankName: organizerForm.bankName,
      bankBranch: organizerForm.bankBranch || "",
      };

      const newOrganizer = await createOrganizer(organizerData);
      
      // Refresh organizers list
      await fetchOrganizers(currentUser.id);
      
      // Auto-select new organizer
      setFormData((prev) => ({
        ...prev,
        organizerId: newOrganizer.id || newOrganizer.organizerId,
      }));

      // Reset form and close modal
      setOrganizerForm({
        organizerName: "",
        organizerDescription: "",
        contactEmail: "",
        contactPhone: "",
        bankAccountHolder: "",
        bankAccountNumber: "",
        bankName: "",
        bankBranch: "",
      });
      setShowOrganizerModal(false);
      setSuccess("Tạo đơn vị tổ chức thành công!");
    } catch (err) {
      console.error("Error creating organizer:", err);
      alert(err.message || "Không thể tạo đơn vị tổ chức. Vui lòng thử lại!");
    } finally {
      setCreatingOrganizer(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      const eventData = {
        title: formData.title,
        description: formData.description,
        categoryId: formData.categoryId,
        venueId: formData.venueId,
        organizerId: formData.organizerId,
        confirmationMessage: formData.confirmationMessage,
        // Status is always DRAFT when creating - removed from request
      };

      const createdEvent = await createEvent(eventData, mainImageFile);
      
      // Upload additional images if any
      if (additionalImages.length > 0 && createdEvent.id) {
        try {
          await addEventImages(createdEvent.id, additionalImages);
          console.log("Additional images uploaded successfully");
        } catch (imgErr) {
          console.error("Error uploading additional images:", imgErr);
          // Don't fail the whole process if additional images fail
        }
      }
      
      setSuccess("Tạo sự kiện thành công! Đang chuyển đến danh sách sự kiện của bạn...");
      // Refresh danh sách sự kiện trước khi chuyển tab
      if (organizers.length > 0) {
        await fetchMyEventsAndTickets();
      }
      // Chuyển về tab 'Sự kiện của tôi' để xem sự kiện vừa tạo
      setTimeout(() => {
        setActiveTab("events");
        navigate(`/create-event?tab=events`, { replace: true });
      }, 1200);
    } catch (err) {
      console.error("Error creating event:", err);
      setError(err.message || "Không thể tạo sự kiện. Vui lòng thử lại!");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex">
        <AdminSidebar />
        <div className="flex-1 ml-64 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
            <p className="text-white/60">Đang tải dữ liệu quản lý sự kiện...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white flex">
      <AdminSidebar mode="creator" />

      {/* Main Content */}
      <div className="ml-64 flex-1">
        <AdminHeader
          title="Trung tâm sự kiện"
          subtitle={`Xin chào ${
            currentUser?.email || "Event Manager"
          } • Tạo mới, quản lý sự kiện, cấu hình vé và theo dõi doanh thu`}
          showStatus={false}
          align="center"
        />

        <div className="p-8 space-y-8 text-left">
          {/* Alerts */}
          {(error || success) && (
            <div className="w-full grid grid-cols-1 gap-4">
        {error && (
                <div className="bg-red-500/10 border border-red-500/40 rounded-xl p-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <div>
                    <p className="font-semibold text-red-300">
                      Không thể xử lý yêu cầu
                    </p>
                    <p className="text-sm text-red-200/80">{error}</p>
                  </div>
          </div>
        )}
        {success && (
                <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-emerald-300">
                      Thao tác thành công
                    </p>
                    <p className="text-sm text-emerald-200/80">{success}</p>
                  </div>
                </div>
              )}
          </div>
        )}

          {requiresOrganizer && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-100 p-5 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5" />
                <div>
                  <p className="font-semibold">
                    Đăng ký đơn vị tổ chức trước khi tạo sự kiện
                  </p>
                  <p className="text-sm text-amber-100/80">
                    Mỗi tài khoản chỉ được sở hữu 1 đơn vị tổ chức. Hoàn tất biểu
                    mẫu để mở khóa trang tạo sự kiện.
                  </p>
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setShowOrganizerModal(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-400/20 transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Mở biểu mẫu đăng ký
                </button>
              </div>
            </div>
          )}

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {summaryCards.map((card, idx) => (
              <div
                key={idx}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-gray-900/60 backdrop-blur-sm p-6"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-400">{card.title}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {card.description}
                    </p>
                  </div>
                  <div
                    className={`rounded-xl bg-gradient-to-br ${card.color} p-3`}
                  >
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
            ))}
          </div>

          {/* Tab navigation */}
          <div className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
            {[
              {
                id: "create",
                label: "Tạo sự kiện",
                icon: PlusCircle,
              },
              {
                id: "events",
                label: "Sự kiện của tôi",
                icon: Calendar,
              },
              {
                id: "tickets",
                label: "Vé & gói vé của tôi",
                icon: ClipboardList,
              },
              {
                id: "revenue",
                label: "Doanh thu của tôi",
                icon: BarChart3,
              },
            {
              id: "payouts",
              label: "Lệnh rút tiền",
              icon: Wallet,
            },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-[0_0_30px_-15px_rgba(16,185,129,0.8)]"
                    : "text-gray-400 hover:text-white border border-transparent hover:border-white/20"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "create" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <form
                  onSubmit={handleSubmit}
                  className="bg-gray-900/70 border border-white/10 rounded-2xl p-6 backdrop-blur"
                >
                  <fieldset
                    disabled={requiresOrganizer}
                    className={`space-y-6 ${requiresOrganizer ? "opacity-60" : ""}`}
                    style={{ border: "none", padding: 0, margin: 0 }}
                  >
                    <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-emerald-400" />
                      <h2 className="text-lg font-semibold">
                        Thông tin sự kiện
            </h2>
                    </div>
                    <p className="mt-1 text-sm text-gray-400">
                      Hãy cung cấp đầy đủ thông tin để sự kiện hiển thị đẹp mắt
                      trên Ticketify.
                    </p>
                  </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tên sự kiện <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                        className={`w-full rounded-lg border bg-gray-950/70 px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 ${
                          errors.title
                            ? "border-red-500/60 focus:ring-red-500/60"
                            : "border-white/10"
                        }`}
                        placeholder="Ví dụ: Đêm nhạc hội mùa hè"
                />
                {errors.title && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.title}
                        </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Mô tả <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={6}
                        className={`w-full rounded-lg border bg-gray-950/70 px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60 resize-none ${
                          errors.description
                            ? "border-red-500/60 focus:ring-red-500/60"
                            : "border-white/10"
                        }`}
                        placeholder="Chia sẻ nội dung, khách mời, trải nghiệm nổi bật của sự kiện..."
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.description}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Danh mục <span className="text-red-400">*</span>
                </label>
                {loadingCategories ? (
                        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-gray-950/70 px-4 py-3">
                          <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                          <span className="text-sm text-gray-400">
                            Đang tải danh mục...
                          </span>
                  </div>
                ) : (
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                          className={`w-full rounded-lg border bg-gray-950/70 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60 ${
                            errors.categoryId
                              ? "border-red-500/60 focus:ring-red-500/60"
                              : "border-white/10"
                          }`}
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((cat) => (
                      <option
                        key={cat.id || cat.categoryId}
                        value={cat.id || cat.categoryId}
                      >
                        {cat.name || cat.categoryName}
                      </option>
                    ))}
                  </select>
                )}
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.categoryId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Địa điểm <span className="text-red-400">*</span>
                </label>
                {loadingVenues ? (
                        <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-gray-950/70 px-4 py-3">
                          <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                          <span className="text-sm text-gray-400">
                            Đang tải địa điểm...
                          </span>
                  </div>
                ) : (
                        <div className="flex gap-2">
                  <select
                    name="venueId"
                    value={formData.venueId}
                    onChange={handleInputChange}
                            className={`flex-1 rounded-lg border bg-gray-950/70 px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60 ${
                              errors.venueId
                                ? "border-red-500/60 focus:ring-red-500/60"
                                : "border-white/10"
                            }`}
                  >
                    <option value="">-- Chọn địa điểm --</option>
                    {venues.map((venue) => (
                      <option
                        key={venue.id || venue.venueId}
                        value={venue.id || venue.venueId}
                      >
                                {(venue.name || venue.venueName) +
                                  (venue.address ? ` • ${venue.address}` : "")}
                      </option>
                    ))}
                  </select>
                          <button
                            type="button"
                            onClick={() => setShowVenueModal(true)}
                            className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                          >
                            Chọn/Thêm
                          </button>
                        </div>
                )}
                {errors.venueId && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.venueId}
                        </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Đơn vị tổ chức <span className="text-red-400">*</span>
                </label>
                <div className="flex gap-2">
                  {loadingOrganizers ? (
                    <div className="flex-1 flex items-center gap-2 rounded-lg border border-white/10 bg-gray-950/70 px-4 py-3">
                      <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
                      <span className="text-sm text-gray-400">
                        Đang tải đơn vị tổ chức...
                      </span>
                    </div>
                  ) : hasOrganizer ? (
                    <input
                      type="text"
                      value={
                        organizerDisplayName ||
                        "Đơn vị tổ chức của bạn"
                      }
                      readOnly
                      className="w-full rounded-lg border border-emerald-500/30 bg-gray-950/70 px-4 py-3 text-white placeholder-gray-500 focus:outline-none cursor-not-allowed"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowOrganizerModal(true)}
                      className="flex-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      + Tạo mới
                    </button>
                  )}
                </div>
                {errors.organizerId && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.organizerId}
                  </p>
                )}
              </div>

              {/* Status removed - events are always created as DRAFT */}

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thông báo xác nhận
                </label>
                <input
                  type="text"
                  name="confirmationMessage"
                  value={formData.confirmationMessage}
                  onChange={handleInputChange}
                        className="w-full rounded-lg border border-white/10 bg-gray-950/70 px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                  placeholder="Cảm ơn bạn đã đăng ký!"
                />
              </div>
            </div>

                    <div className="flex gap-4 pt-2">
                      <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex-1 rounded-lg border border-white/10 bg-transparent px-6 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/5"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={submitting || requiresOrganizer}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:from-emerald-600 hover:to-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Đang tạo sự kiện...
                          </>
                        ) : (
                          "Tạo sự kiện"
                        )}
                      </button>
                    </div>
                  </fieldset>
                </form>
          </div>

              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-lg font-semibold">Ảnh chính</h3>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">
                    Ảnh sẽ xuất hiện ở danh sách sự kiện và trang chi tiết.
                    Khuyến nghị tỷ lệ 16:9, dung lượng dưới 5MB.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleMainImageChange}
                  className="hidden"
                  id="mainImageInput"
                />
                <label
                  htmlFor="mainImageInput"
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-4 text-sm transition ${
                    errors.mainImage
                            ? "border-red-500/60 text-red-300 hover:bg-red-500/10"
                            : "border-white/20 text-gray-300 hover:bg-white/5"
                        }`}
                >
                        <Upload className="h-4 w-4" />
                    {mainImageFile
                      ? mainImageFile.name
                          : "Tải ảnh bìa (PNG, JPG, JPEG)"}
                </label>
              {errors.mainImage && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.mainImage}
                        </p>
              )}
                    </div>

                    {mainImagePreview ? (
                      <div className="relative overflow-hidden rounded-xl border border-white/10">
                  <img
                    src={mainImagePreview}
                          alt="Main preview"
                          className="h-48 w-full object-cover"
                  />
                </div>
                    ) : (
                      <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-white/10 border-dashed bg-gray-950/70 text-sm text-gray-500">
                        <ImageIcon className="mb-2 h-8 w-8 text-gray-700" />
                        Xem trước ảnh sẽ hiển thị tại đây
                      </div>
              )}
            </div>
          </div>

                {/* Additional Images Gallery */}
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-lg font-semibold">Ảnh phụ (Gallery)</h3>
                  </div>
                  <p className="mt-2 text-sm text-gray-400">
                    Thêm tối đa 10 ảnh để hiển thị trong gallery sự kiện. 
                    Dung lượng mỗi ảnh dưới 5MB.
                  </p>

                  <div className="mt-4 space-y-4">
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleAdditionalImagesChange}
                        className="hidden"
                        id="additionalImagesInput"
                      />
                      <label
                        htmlFor="additionalImagesInput"
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-4 text-sm transition ${
                          errors.additionalImages
                            ? "border-red-500/60 text-red-300 hover:bg-red-500/10"
                            : "border-white/20 text-gray-300 hover:bg-white/5"
                        }`}
                      >
                        <Upload className="h-4 w-4" />
                        Chọn nhiều ảnh ({additionalImages.length}/10)
                      </label>
                      {errors.additionalImages && (
                        <p className="mt-1 text-xs text-red-400">
                          {errors.additionalImages}
                        </p>
                      )}
                    </div>

                    {/* Image Previews Grid */}
                    {additionalImagePreviews.length > 0 && (
                      <div className="grid grid-cols-2 gap-3">
                        {additionalImagePreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className="h-32 w-full object-cover rounded-lg border border-white/10"
                            />
                            <button
                              type="button"
                              onClick={() => removeAdditionalImage(index)}
                              className="absolute top-2 right-2 p-1.5 bg-red-500/90 hover:bg-red-600 rounded-full transition-all opacity-0 group-hover:opacity-100"
                            >
                              <X className="h-4 w-4 text-white" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {additionalImagePreviews.length === 0 && (
                      <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-white/10 border-dashed bg-gray-950/70 text-sm text-gray-500">
                        <ImageIcon className="mb-2 h-8 w-8 text-gray-700" />
                        Chưa có ảnh phụ nào
                      </div>
                    )}
                  </div>
                </div>

                {/* <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <h3 className="text-lg font-semibold">
                    Hướng dẫn cấu hình sự kiện
                  </h3>
                  <ul className="mt-3 space-y-3 text-sm text-gray-400">
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Tạo ban tổ chức để hệ thống gắn quyền quản trị sự kiện cho
                      bạn.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Sau khi tạo sự kiện, hãy chuyển sang tab Quản lý vé để cấu
                      hình gói vé.
                    </li>
                  
                  </ul>
                </div> */}
              </div>
            </div>
          )}

          {activeTab === "events" && (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-gray-900/70 backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                    <Calendar className="h-5 w-5 text-emerald-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Sự kiện của tôi</h2>
                </div>
                <button
                  onClick={() => setActiveTab("create")}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/20 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-500/30"
                >
                  <PlusCircle className="h-4 w-4" />
                  Tạo sự kiện mới
                </button>
              </div>
              {loadingMyEvents ? (
                <div className="p-8">
                  <div className="text-sm text-gray-400">Đang tải sự kiện của bạn...</div>
                </div>
              ) : myEvents.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-white/10 table-fixed">
                    <thead>
                      <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                        <th className="px-6 py-3 w-[30%] text-center">Sự kiện</th>
                        <th className="px-6 py-3 w-[20%] text-center">Địa điểm</th>
                        <th className="px-6 py-3 w-[15%] text-center">Ngày</th>
                        <th className="px-6 py-3 w-[12%] text-center">Trạng thái</th>
                        <th className="px-6 py-3 w-[23%] text-center">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {myEvents.map((event) => (
                        <tr key={event.id || event.eventId} className="transition hover:bg-white/5">
                          <td className="px-6 py-4 text-center">
                            <div className="inline-flex items-center justify-center gap-3">
                              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-white flex-shrink-0">
                                {(event.title || "").slice(0, 2).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-white truncate">{event.title}</p>
                                <p className="text-xs text-gray-400 truncate">{event.subtitle || ""}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-sm text-gray-300">
                              {event.address || event.venue?.name || ""}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="text-sm text-gray-300">
                              {event.date || ""} {event.time ? `• ${event.time}` : ""}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${
                                (event.status || "").toUpperCase() === "PUBLISHED"
                                  ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                                  : "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20"
                              }`}
                            >
                              {(event.status || "DRAFT").toUpperCase() === "PUBLISHED"
                                ? "Đã xuất bản"
                                : "Nháp"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
                                onClick={() => {
                                  const id = event.id || event.eventId;
                                    if (!id) return;
                                    navigate(`/create-event/edit/${id}?tab=overview`);
                                }}
                                className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 transition-colors"
            >
                                Quản lý
            </button>
            <button
                                type="button"
                                onClick={() => {
                                  const evId = event.id || event.eventId;
                                  if (!evId) return;
                                  navigate(`/create-event/edit/${evId}?tab=sessions`);
                                }}
                                className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                              >
                                + Phiên
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const evId = event.id || event.eventId;
                                  if (!evId) return;
                                  navigate(`/create-event/edit/${evId}?tab=tickets`);
                                }}
                                className="inline-flex items-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                              >
                                + Gói vé
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8">
                  <div className="rounded-xl border border-dashed border-white/15 bg-gray-950/50 p-8 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">
                      <PlusCircle className="h-6 w-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Bạn chưa có sự kiện nào</h3>
                    <p className="mt-1 text-sm text-gray-400">
                      Hãy tạo sự kiện đầu tiên của bạn để bắt đầu bán vé và theo dõi doanh thu.
                    </p>
                    <button
                      onClick={() => setActiveTab("create")}
                      className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-emerald-600 hover:to-green-700"
                    >
                      <PlusCircle className="h-4 w-4" />
                      Tạo sự kiện
            </button>
          </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "tickets" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                    <ClipboardList className="h-5 w-5 text-blue-400" />
                  </div>
                  <h2 className="text-lg font-semibold">Vé & gói vé của tôi</h2>
                </div>
                {loadingMyTickets ? (
                  <div className="p-6 text-sm text-gray-400">Đang tải gói vé của bạn...</div>
                ) : myTicketTypes.length > 0 ? (
                  <div className="mt-6 overflow-x-auto flex justify-center">
                    <div className="w-full max-w-6xl">
                    <table className="min-w-full divide-y divide-white/10 text-sm table-fixed">
                      <thead>
                        <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                          <th className="px-4 py-3">Sự kiện</th>
                          <th className="px-4 py-3">Loại vé</th>
                          <th className="px-4 py-3">Giá vé</th>
                          <th className="px-4 py-3">Tình trạng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {myTicketTypes.map((ticket) => (
                          <tr key={ticket.id || ticket.ticketTypeId} className="hover:bg-white/5">
                            <td className="px-4 py-3 text-white">
                              <div>
                                <p className="font-medium">
                                  {ticket._eventTitle || ticket.eventTitle || ""}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {ticket._eventLocation || ""}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-300">
                              {ticket.ticketName || ticket.name || ticket.ticketTypeName || ""}
                            </td>
                            <td className="px-4 py-3 font-semibold text-emerald-300">
                              {formatCurrency(ticket.price || 0)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  ticket.available !== false
                                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                                    : "bg-red-500/10 text-red-300 border border-red-500/30"
                                }`}
                              >
                                {ticket.available !== false ? "Đang mở" : "Tạm khóa"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="rounded-xl border border-dashed border-white/15 bg-gray-950/50 p-8 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white">
                        <ClipboardList className="h-6 w-6" />
                      </div>
                      <h3 className="text-lg font-semibold text-white">Chưa có gói vé nào</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        Tạo sự kiện trước, sau đó cấu hình gói vé cho từng sự kiện của bạn.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "revenue" && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/10">
                      <BarChart3 className="h-5 w-5 text-orange-400" />
                    </div>
                    <h2 className="text-lg font-semibold">
                      Doanh thu theo danh mục
                    </h2>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                    Ước tính
                  </span>
                </div>
                <div className="mt-6 space-y-4">
                  {revenueBreakdown.map((item) => (
                    <div
                      key={item.category}
                      className="rounded-xl border border-white/10 bg-gray-950/60 p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="text-left">
                          <p className="text-left text-sm font-semibold text-white">
                            {item.category.toUpperCase()}
                          </p>
                          <p className="text-left text-xs text-gray-400">
                            {item.events} sự kiện • {item.tickets} vé
                          </p>
                        </div>
                        <p className="text-right text-lg font-semibold text-emerald-300">
                          {formatCurrency(item.revenue)}
                        </p>
                      </div>
                      <div className="mt-3 h-1.5 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500"
                          style={{
                            width: `${
                              revenueDisplay.numeric && revenueDisplay.numeric > 0
                                ? Math.min(
                                    100,
                                    (item.revenue / revenueDisplay.numeric) * 100
                                  )
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <h3 className="text-lg font-semibold">
                    Tổng quan tài chính
                  </h3>
                  <div className="mt-4 space-y-4 text-sm text-gray-300">
                    <div className="flex items-center justify-between">
                      <span>Vé ước tính</span>
                      <span className="font-semibold text-white">
                        {ticketsDisplay.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Doanh thu tiềm năng</span>
                      <span className="font-semibold text-emerald-300">
                        {revenueDisplay.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Tỉ lệ chuyển đổi giả lập</span>
                      <span className="font-semibold text-white">42%</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <h3 className="text-lg font-semibold">Gợi ý tiếp theo</h3>
                  <ul className="mt-4 space-y-3 text-sm text-gray-400">
                    <li>• Gọi API `POST /api/events` để tạo sự kiện mới.</li>
                    <li>• Dùng `POST /api/ticket-types` để tạo gói vé.</li>
                    <li>
                      • Kiểm tra thanh toán với endpoint `POST /api/payments`.
                    </li>
                    <li>
                      • Sử dụng API Notification để gửi email xác nhận cho khách.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === "payouts" && (
            hasOrganizer ? (
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                        <Banknote className="h-6 w-6 text-emerald-300" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-white">
                          Tạo lệnh rút tiền
                        </h2>
                        <p className="text-sm text-gray-400">
                          Chỉ những sự kiện đã hoàn tất mới được phép rút tiền.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRefreshPayouts}
                      disabled={loadingPayouts}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-300 transition hover:text-white disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${
                          loadingPayouts ? "animate-spin" : ""
                        }`}
                      />
                      Làm mới
                    </button>
                  </div>
                  {eligibleEvents.length > 0 ? (
                    <div className="mt-6 space-y-4">
                      {eligibleEvents.map((event) => {
                        const eventId = event.id || event.eventId;
                        const hasActivePayout =
                          eventId && activePayoutEventIds.has(eventId);
                        const isRequesting =
                          requestingEventId &&
                          eventId &&
                          requestingEventId === eventId;
                        const buttonDisabled =
                          !eventId || hasActivePayout || isRequesting;
                        return (
                          <div
                            key={eventId || event.title}
                            className="flex flex-col gap-4 rounded-xl border border-white/10 bg-gray-950/60 p-4 md:flex-row md:items-center md:justify-between"
                          >
                            <div>
                              <p className="text-base font-semibold text-white">
                                {event.title}
                              </p>
                              <p className="text-sm text-gray-400">
                                Trạng thái sự kiện:{" "}
                                {(event.status || "UNKNOWN").toUpperCase()}
                              </p>
                              {hasActivePayout && (
                                <p className="text-xs text-amber-300 mt-1">
                                  Đã có lệnh rút tiền đang chờ xử lý
                                </p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRequestPayout(eventId)}
                              disabled={buttonDisabled}
                              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:from-emerald-600 hover:to-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isRequesting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                  Đang gửi...
                                </>
                              ) : hasActivePayout ? (
                                "Đang chờ xử lý"
                              ) : (
                                "Tạo lệnh rút"
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-gray-950/60 p-6 text-center text-sm text-gray-400">
                      Bạn chưa có sự kiện nào ở trạng thái{" "}
                      <span className="text-emerald-300 font-semibold">
                        COMPLETED
                      </span>
                      . Hoàn tất sự kiện để mở khóa lệnh rút tiền.
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-gray-900/70 p-6 backdrop-blur">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Lịch sử lệnh rút tiền
                      </h2>
                      <p className="text-sm text-gray-400">
                        Theo dõi trạng thái xử lý từng lệnh rút.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={payoutStatusFilter}
                        onChange={(e) => setPayoutStatusFilter(e.target.value)}
                        className="rounded-lg border border-white/10 bg-gray-950/70 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
                      >
                        {payoutStatusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleRefreshPayouts}
                        disabled={loadingPayouts}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:text-white disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${
                            loadingPayouts ? "animate-spin" : ""
                          }`}
                        />
                        Làm mới
                      </button>
                    </div>
                  </div>
                  {payoutError && (
                    <p className="mt-4 text-sm text-red-400">{payoutError}</p>
                  )}
                  {loadingPayouts ? (
                    <div className="flex h-40 items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
                    </div>
                  ) : payouts.length > 0 ? (
                    <div className="mt-4 overflow-x-auto">
                      <table className="min-w-full divide-y divide-white/10 text-sm">
                        <thead>
                          <tr className="text-left text-xs uppercase text-gray-400">
                            <th className="px-4 py-3">Mã lệnh</th>
                            <th className="px-4 py-3">Sự kiện</th>
                            <th className="px-4 py-3">Số tiền</th>
                            <th className="px-4 py-3">Trạng thái</th>
                            <th className="px-4 py-3">Cập nhật</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {payouts.map((payout) => (
                            <tr key={payout.payoutRequestId}>
                              <td className="px-4 py-3 font-mono text-xs text-gray-400">
                                {payout.payoutRequestId}
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-sm font-medium text-white">
                                  {payout.eventTitle || payout.eventId}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {payout.bankName
                                    ? `${payout.bankName} • ${
                                        payout.bankAccountNumberMasked || ""
                                      }`
                                    : "—"}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-emerald-300">
                                  {formatCurrency(
                                    payout.netPayoutAmount ??
                                      payout.totalRevenue,
                                    payout.currency || "VND"
                                  )}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {payout.currency || "VND"}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                {renderPayoutStatusBadge(payout.status)}
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-sm text-white">
                                  {formatDateTime(
                                    payout.updatedAt || payout.createdAt
                                  )}
                                </p>
                                {payout.adminNote && (
                                  <p className="mt-1 text-xs text-gray-400 italic">
                                    {payout.adminNote}
                                  </p>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {hasMorePayoutPages && (
                        <div className="mt-4 flex justify-center">
                          <button
                            type="button"
                            onClick={handleLoadMorePayouts}
                            disabled={loadingPayouts}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-200 transition hover:text-white disabled:opacity-50"
                          >
                            {loadingPayouts ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Đang tải...
                              </>
                            ) : (
                              "Tải thêm"
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="mt-6 rounded-xl border border-dashed border-white/10 bg-gray-950/60 p-8 text-center text-sm text-gray-400">
                      Bạn chưa có lệnh rút tiền nào.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-100">
                Vui lòng đăng ký đơn vị tổ chức để sử dụng chức năng rút tiền.
              </div>
            )
          )}
        </div>
      </div>

      {/* Create Organizer Modal */}
      {showOrganizerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#23252C] border border-white/10 rounded-xl">
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#23252C]">
              <h2 className="text-xl font-bold text-white">
                Tạo đơn vị tổ chức mới
              </h2>
              {!requiresOrganizer && (
                <button
                  onClick={() => setShowOrganizerModal(false)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Form */}
            <div className="p-6 space-y-4">
              {requiresOrganizer && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
                  Tạo đơn vị tổ chức là bước bắt buộc trước khi tạo sự kiện. Biểu mẫu
                  sẽ được mở khóa sau khi bạn hoàn tất thông tin bên dưới.
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tên ban tổ chức <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="organizerName"
                  value={organizerForm.organizerName}
                  onChange={handleOrganizerInputChange}
                  maxLength={80}
                  className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="Nhập tên ban tổ chức"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {organizerForm.organizerName.length} / 80
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thông tin ban tổ chức
                </label>
                <textarea
                  name="organizerDescription"
                  value={organizerForm.organizerDescription}
                  onChange={handleOrganizerInputChange}
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none"
                  placeholder="Nhập thông tin về ban tổ chức"
                />
                <p className="mt-1 text-xs text-gray-500">
                  {organizerForm.organizerDescription.length} / 500
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email liên hệ <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={organizerForm.contactEmail}
                    onChange={handleOrganizerInputChange}
                    className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    placeholder="email@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Số điện thoại
                  </label>
                  <input
                    type="tel"
                    name="contactPhone"
                    value={organizerForm.contactPhone}
                    onChange={handleOrganizerInputChange}
                    className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    placeholder="0123456789"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-gray-900/40 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Thông tin ngân hàng <span className="text-red-400">*</span>
                    </p>
                    <p className="text-xs text-gray-400">
                      Dùng để nhận tiền bán vé & thanh toán đối soát
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Tên chủ tài khoản <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="bankAccountHolder"
                      value={organizerForm.bankAccountHolder}
                      onChange={handleOrganizerInputChange}
                      className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      placeholder="VD: NGUYEN VAN A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Số tài khoản <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="bankAccountNumber"
                      value={organizerForm.bankAccountNumber}
                      onChange={handleOrganizerInputChange}
                      inputMode="numeric"
                      className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      placeholder="VD: 0123456789"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Ngân hàng <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={organizerForm.bankName}
                      onChange={handleOrganizerInputChange}
                      className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      placeholder="VD: Vietcombank"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Chi nhánh (tuỳ chọn)
                    </label>
                    <input
                      type="text"
                      name="bankBranch"
                      value={organizerForm.bankBranch}
                      onChange={handleOrganizerInputChange}
                      className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      placeholder="VD: CN Hồ Chí Minh"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div
                className={`flex gap-3 pt-4 border-t border-white/10 ${
                  requiresOrganizer ? "justify-end" : ""
                }`}
              >
                {!requiresOrganizer && (
                  <button
                    type="button"
                    onClick={() => setShowOrganizerModal(false)}
                    className="flex-1 px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Hủy
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCreateOrganizer}
                  disabled={creatingOrganizer}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {creatingOrganizer ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang tạo...
                    </>
                  ) : (
                    "Tạo mới"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showVenueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#23252C] border border-white/10 rounded-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#23252C]">
              <h2 className="text-xl font-bold text-white">Chọn hoặc thêm địa điểm</h2>
              <button
                onClick={() => setShowVenueModal(false)}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 pt-4 flex items-center gap-2">
              <button
                onClick={() => setVenueModalTab("pick")}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  venueModalTab === "pick"
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Chọn địa điểm
              </button>
              <button
                onClick={() => setVenueModalTab("create")}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  venueModalTab === "create"
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Thêm địa điểm mới
              </button>
            </div>
            <div className="p-6">
              {venueModalTab === "pick" ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={venueSearch}
                      onChange={(e) => setVenueSearch(e.target.value)}
                      placeholder="Tìm theo tên hoặc địa chỉ..."
                      className="flex-1 px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                    />
                  </div>
                  <div className="max-h-[50vh] overflow-y-auto divide-y divide-white/10 rounded-lg border border-white/10">
                    {venues
                      .filter((v) => {
                        if (!venueSearch.trim()) return true;
                        const q = venueSearch.toLowerCase();
                        const name = (v.name || v.venueName || "").toLowerCase();
                        const addr = (v.address || "").toLowerCase();
                        return name.includes(q) || addr.includes(q);
                      })
                      .map((v) => {
                        const id = v.id || v.venueId;
                        const name = v.name || v.venueName || "Địa điểm";
                        const address = v.address || "";
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, venueId: id }));
                              setShowVenueModal(false);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors"
                          >
                            <p className="text-sm text-white">{name}</p>
                            {address && (
                              <p className="text-xs text-gray-400">{address}</p>
                            )}
                          </button>
                        );
                      })}
                    {venues.length === 0 && (
                      <div className="px-4 py-6 text-center text-sm text-gray-400">
                        Chưa có địa điểm nào
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Tên hiển thị <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.name}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: Nhà thi đấu Phú Thọ"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Tên địa điểm (venueName) <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.venueName}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, venueName: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: Phu Tho Stadium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Mô tả (tuỳ chọn)
                    </label>
                    <input
                      type="text"
                      value={venueForm.description}
                      onChange={(e) =>
                        setVenueForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      placeholder="Mô tả ngắn"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Tỉnh/TP <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.province}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, province: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: Hồ Chí Minh"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Quận/Huyện <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.district}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, district: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: Quận 11"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Phường/Xã <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.ward}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, ward: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: Phường 15"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Số nhà/Đường <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        value={venueForm.streetAddress}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, streetAddress: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: 221 Lý Thường Kiệt"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Vĩ độ (tuỳ chọn)
                      </label>
                      <input
                        type="text"
                        value={venueForm.latitude}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, latitude: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: 10.7769"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Kinh độ (tuỳ chọn)
                      </label>
                      <input
                        type="text"
                        value={venueForm.longitude}
                        onChange={(e) =>
                          setVenueForm((prev) => ({ ...prev, longitude: e.target.value }))
                        }
                        className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                        placeholder="VD: 106.658"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowVenueModal(false)}
                      className="flex-1 px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      disabled={creatingVenue}
                      onClick={async () => {
                        if (
                          !venueForm.name.trim() ||
                          !venueForm.venueName.trim() ||
                          !venueForm.province.trim() ||
                          !venueForm.district.trim() ||
                          !venueForm.ward.trim() ||
                          !venueForm.streetAddress.trim()
                        ) {
                          alert("Vui lòng nhập đủ các trường bắt buộc");
                          return;
                        }
                        try {
                          setCreatingVenue(true);
                          const created = await createVenue({
                            name: venueForm.name,
                            description: venueForm.description || "",
                            venueName: venueForm.venueName,
                            province: venueForm.province,
                            district: venueForm.district,
                            ward: venueForm.ward,
                            streetAddress: venueForm.streetAddress,
                            latitude: venueForm.latitude
                              ? Number(venueForm.latitude)
                              : undefined,
                            longitude: venueForm.longitude
                              ? Number(venueForm.longitude)
                              : undefined,
                          });
                          await fetchVenues();
                          const newId = created?.id || created?.venueId;
                          if (newId) {
                            setFormData((prev) => ({ ...prev, venueId: newId }));
                          }
                          setVenueForm({
                            name: "",
                            description: "",
                            venueName: "",
                            province: "",
                            district: "",
                            ward: "",
                            streetAddress: "",
                            latitude: "",
                            longitude: "",
                          });
                          setShowVenueModal(false);
                        } catch (err) {
                          console.error("Create venue error:", err);
                          alert(err.message || "Không thể tạo địa điểm. Vui lòng thử lại!");
                        } finally {
                          setCreatingVenue(false);
                        }
                      }}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {creatingVenue ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Đang tạo...
                        </span>
                      ) : (
                        "Tạo địa điểm"
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateEvent;

