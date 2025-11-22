import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  Calendar,
  Layers,
  Ticket,
  ArrowLeft,
  RefreshCw,
  MapPin,
  User,
  Tag,
  Clock,
  PlusCircle,
  Loader2,
  X,
  AlertCircle,
  PencilLine,
} from "lucide-react";
import AdminSidebar from "../../components/admin/AdminSidebar";
import AdminHeader from "../../components/admin/AdminHeader";
import { APP_CONFIG } from "../../utils/constants";
import {
  getEventById,
  getSessionsByEvent,
  getTicketTypesByEvent,
  createSession,
  createTicketType,
  updateEvent,
  addEventImages,
  getEventImages,
  deleteEventImage,
  submitEventForReview,
} from "../../services/adminService";

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" && value.trim().length > 0 ? value : "—";
  }
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const formatCurrency = (value, currency = "VND") => {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) {
    return `${value} ${currency}`.trim();
  }
  try {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency,
    }).format(numericValue);
  } catch (error) {
    return `${numericValue.toLocaleString("vi-VN")} ${currency}`.trim();
  }
};

const normalizeList = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
};

const EditEvent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { eventId } = useParams();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [eventDetail, setEventDetail] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    status: "DRAFT",
  });
  const [sessionForm, setSessionForm] = useState({
    sessionName: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    saleStartDate: "",
    saleStartTime: "",
    saleEndDate: "",
    saleEndTime: "",
  });
  const [ticketForm, setTicketForm] = useState({
    sessionId: "",
    ticketName: "",
    ticketDescription: "",
    price: "",
    currency: "VND",
    totalQuantity: "",
  });
  const [savingEvent, setSavingEvent] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [savingTicket, setSavingTicket] = useState(false);
  const [eventError, setEventError] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [ticketError, setTicketError] = useState("");
  const [imageFiles, setImageFiles] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [imageError, setImageError] = useState("");
  const [eventImages, setEventImages] = useState([]);
  const [contentForm, setContentForm] = useState({
    description: "",
    confirmationMessage: "",
  });
  const [savingContent, setSavingContent] = useState(false);
  const [contentError, setContentError] = useState("");
  const [submittingForReview, setSubmittingForReview] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [showEditSessionModal, setShowEditSessionModal] = useState(false);
  const [editSessionError, setEditSessionError] = useState("");
  const [editSessionForm, setEditSessionForm] = useState({
    sessionId: "",
    sessionName: "",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    saleStartDate: "",
    saleStartTime: "",
    saleEndDate: "",
    saleEndTime: "",
  });
  // Refs to force-open native pickers
  const startDateRef = useRef(null);
  const startTimeRef = useRef(null);
  const endDateRef = useRef(null);
  const endTimeRef = useRef(null);
  const saleStartDateRef = useRef(null);
  const saleStartTimeRef = useRef(null);
  const saleEndDateRef = useRef(null);
  const saleEndTimeRef = useRef(null);

  const tabs = useMemo(
    () => [
      { id: "overview", label: "Thông tin chung", icon: Calendar },
      { id: "content", label: "Nội dung & Ảnh", icon: Tag },
      {
        id: "sessions",
        label: `Phiên sự kiện${sessions.length ? ` (${sessions.length})` : ""}`,
        icon: Layers,
      },
      {
        id: "tickets",
        label: `Gói vé & giá${ticketTypes.length ? ` (${ticketTypes.length})` : ""}`,
        icon: Ticket,
      },
    ],
    [sessions.length, ticketTypes.length]
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get("tab");
    if (tabParam && ["overview", "content", "sessions", "tickets"].includes(tabParam)) {
      setActiveTab(tabParam);
    } else {
      setActiveTab("overview");
    }
  }, [eventId, location.search]);

  const fetchEventData = useCallback(
    async (options = {}) => {
      if (!eventId) {
        setError("Không tìm thấy mã sự kiện hợp lệ.");
        setEventDetail(null);
        setSessions([]);
        setTicketTypes([]);
        setLoading(false);
        return;
      }

      const silent = options.silent === true;
      if (!silent) {
        setLoading(true);
      }
      setError("");

      try {
      const [eventResponse, sessionsResponse, ticketResponse, imagesResponse] = await Promise.all([
          getEventById(eventId),
          getSessionsByEvent(eventId),
        getTicketTypesByEvent(eventId),
        getEventImages(eventId),
        ]);

        setEventDetail(eventResponse || null);
        setSessions(normalizeList(sessionsResponse));
        setTicketTypes(normalizeList(ticketResponse));
      setEventImages(normalizeList(imagesResponse?.images || imagesResponse));
      } catch (err) {
        console.error("Failed to load event data:", err);
        const message =
          err?.message ||
          err?.response?.data?.description ||
          "Không thể tải thông tin sự kiện. Vui lòng thử lại!";
        setError(message);
        setEventDetail(null);
        setSessions([]);
        setTicketTypes([]);
      setEventImages([]);
      } finally {
        setLoading(false);
      }
    },
    [eventId]
  );

  useEffect(() => {
    fetchEventData();
  }, [fetchEventData]);

  useEffect(() => {
    if (!eventDetail) {
      setEditForm({
        title: "",
        status: "DRAFT",
      });
      setContentForm({
        description: "",
        confirmationMessage: "",
      });
      return;
    }

    setEditForm({
      title: eventDetail.title || eventDetail.eventTitle || "",
      status: (
        eventDetail.status ||
        eventDetail.eventStatus ||
        "DRAFT"
      )
        .toString()
        .toUpperCase(),
    });
    setContentForm({
      description: eventDetail?.description || "",
      confirmationMessage: eventDetail?.confirmationMessage || "",
    });
  }, [eventDetail]);

  const openEditEventModal = () => {
    setEventError("");
    setShowEditEventModal(true);
  };

  const openSessionModal = () => {
    setSessionError("");
    setSessionForm({
      sessionName: `Phiên ${sessions.length + 1}`,
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      saleStartDate: "",
      saleStartTime: "",
      saleEndDate: "",
      saleEndTime: "",
    });
    setShowSessionModal(true);
  };

  const openTicketModal = () => {
    setTicketError("");
    setTicketForm({
      sessionId: sessions[0]?.id || sessions[0]?.sessionId || "",
      ticketName: "",
      ticketDescription: "",
      price: "",
      currency: "VND",
      totalQuantity: "",
      saleStartDatetime: "",
      saleEndDatetime: "",
    });
    setShowTicketModal(true);
  };

  const handleUpdateEvent = async () => {
    setEventError("");
    if (!editForm.title.trim()) {
      setEventError("Vui lòng nhập tên sự kiện");
      return;
    }

    setSavingEvent(true);
    try {
      await updateEvent(eventId, {
        title: editForm.title.trim(),
        status: (editForm.status || "DRAFT").toUpperCase(),
      });
      await fetchEventData({ silent: true });
      setShowEditEventModal(false);
    } catch (err) {
      console.error("Update event error:", err);
      setEventError(
        err?.message ||
          err?.response?.data?.description ||
          "Không thể cập nhật sự kiện. Vui lòng thử lại!"
      );
    } finally {
      setSavingEvent(false);
    }
  };

  const handleCreateSession = async () => {
    setSessionError("");
    if (
      !sessionForm.sessionName.trim() ||
      !sessionForm.startDate ||
      !sessionForm.startTime ||
      !sessionForm.endDate ||
      !sessionForm.endTime ||
      !sessionForm.saleStartDate ||
      !sessionForm.saleStartTime ||
      !sessionForm.saleEndDate ||
      !sessionForm.saleEndTime
    ) {
      setSessionError("Vui lòng nhập đầy đủ thông tin phiên.");
      return;
    }

    setSavingSession(true);
    try {
      // Compose datetime strings without timezone conversion to preserve exact user input
      const compose = (d, t) => `${d}T${t}:00`;
      const startStr = compose(sessionForm.startDate, sessionForm.startTime);
      const endStr = compose(sessionForm.endDate, sessionForm.endTime);
      const saleStartStr = compose(sessionForm.saleStartDate, sessionForm.saleStartTime);
      const saleEndStr = compose(sessionForm.saleEndDate, sessionForm.saleEndTime);

      await createSession(eventId, {
        sessionName: sessionForm.sessionName.trim(),
        startDatetime: startStr,
        endDatetime: endStr,
        saleStartDatetime: saleStartStr,
        saleEndDatetime: saleEndStr,
      });
      await fetchEventData({ silent: true });
      setShowSessionModal(false);
    } catch (err) {
      console.error("Create session error:", err);
      setSessionError(
        err?.message ||
          err?.response?.data?.description ||
          "Không thể tạo phiên. Vui lòng thử lại!"
      );
    } finally {
      setSavingSession(false);
    }
  };

  const handleCreateTicket = async () => {
    setTicketError("");
    if (
      !ticketForm.sessionId ||
      !ticketForm.ticketName.trim() ||
      !ticketForm.price ||
      !ticketForm.totalQuantity
    ) {
      setTicketError("Vui lòng nhập đầy đủ thông tin gói vé.");
      return;
    }

    const priceValue = Number(ticketForm.price);
    const quantityValue = Number(ticketForm.totalQuantity);
    if (Number.isNaN(priceValue) || Number.isNaN(quantityValue)) {
      setTicketError("Giá và số lượng phải là số hợp lệ.");
      return;
    }
    if (priceValue <= 0) {
      setTicketError("Giá phải lớn hơn 0.");
      return;
    }
    if (quantityValue < 1) {
      setTicketError("Số lượng phải lớn hơn hoặc bằng 1.");
      return;
    }
    const currencyValue = (ticketForm.currency || "VND").toUpperCase().slice(0, 3);
    if (!currencyValue || currencyValue.length !== 3) {
      setTicketError("Tiền tệ không hợp lệ (ví dụ: VND).");
      return;
    }

    // Fallback sale window for older BE expecting these fields
    const selectedSession =
      sessions.find((s) => (s.id || s.sessionId) === ticketForm.sessionId) || {};
    const inferredSaleStart =
      selectedSession.startDatetime ||
      selectedSession.startTime ||
      (selectedSession.startDate && selectedSession.startTime
        ? `${selectedSession.startDate}T${selectedSession.startTime}`
        : undefined);
    const inferredSaleEnd =
      selectedSession.endDatetime ||
      selectedSession.endTime ||
      (selectedSession.endDate && selectedSession.endTime
        ? `${selectedSession.endDate}T${selectedSession.endTime}`
        : undefined);

    setSavingTicket(true);
    try {
      await createTicketType({
        eventId,
        sessionId: ticketForm.sessionId,
        ticketName: ticketForm.ticketName.trim(),
        ticketDescription: ticketForm.ticketDescription
          ? ticketForm.ticketDescription.trim()
          : "",
        price: priceValue,
        currency: currencyValue,
        totalQuantity: quantityValue,
        isActive: true,
        ...(inferredSaleStart && { saleStartDatetime: inferredSaleStart }),
        ...(inferredSaleEnd && { saleEndDatetime: inferredSaleEnd }),
      });
      await fetchEventData({ silent: true });
      setShowTicketModal(false);
    } catch (err) {
      console.error("Create ticket type error:", err);
      setTicketError(
        err?.message ||
          err?.response?.data?.description ||
          "Không thể tạo gói vé. Vui lòng thử lại!"
      );
    } finally {
      setSavingTicket(false);
    }
  };

  const openEditSessionModal = (session) => {
    setEditSessionError("");
    const sStart = getSessionStart(session);
    const sEnd = getSessionEnd(session);
    const saleStart =
      session.saleStartDatetime || session.saleStartTime || session.openSaleTime || "";
    const saleEnd =
      session.saleEndDatetime || session.saleEndTime || session.closeSaleTime || "";
    const toParts = (val) => {
      if (!val) return { d: "", t: "" };
      try {
        const d = new Date(val);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        const hh = String(d.getHours()).padStart(2, "0");
        const mi = String(d.getMinutes()).padStart(2, "0");
        return { d: `${yyyy}-${mm}-${dd}`, t: `${hh}:${mi}` };
      } catch {
        // If val is already 'YYYY-MM-DDTHH:mm' or similar, split safely
        const [datePart, timePart] = String(val).split("T");
        return { d: datePart || "", t: (timePart || "").slice(0,5) || "" };
      }
    };
    const sp = toParts(sStart);
    const ep = toParts(sEnd);
    const ssp = toParts(saleStart);
    const sep = toParts(saleEnd);

    setEditSessionForm({
      sessionId: session.id || session.sessionId,
      sessionName: session.sessionName || session.name || "",
      startDate: sp.d,
      startTime: sp.t,
      endDate: ep.d,
      endTime: ep.t,
      saleStartDate: ssp.d,
      saleStartTime: ssp.t,
      saleEndDate: sep.d,
      saleEndTime: sep.t,
    });
    setShowEditSessionModal(true);
  };

  const handleUpdateSession = async () => {
    setEditSessionError("");
    const f = editSessionForm;
    if (
      !f.sessionId ||
      !f.sessionName.trim() ||
      !f.startDate ||
      !f.startTime ||
      !f.endDate ||
      !f.endTime ||
      !f.saleStartDate ||
      !f.saleStartTime ||
      !f.saleEndDate ||
      !f.saleEndTime
    ) {
      setEditSessionError("Vui lòng nhập đầy đủ thông tin phiên.");
      return;
    }
    setSavingSession(true);
    try {
      const compose = (d, t) => `${d}T${t}:00`;
      const startStr = compose(f.startDate, f.startTime);
      const endStr = compose(f.endDate, f.endTime);
      const saleStartStr = compose(f.saleStartDate, f.saleStartTime);
      const saleEndStr = compose(f.saleEndDate, f.saleEndTime);
      await updateSession(f.sessionId, {
        sessionName: f.sessionName.trim(),
        startDatetime: startStr,
        endDatetime: endStr,
        saleStartDatetime: saleStartStr,
        saleEndDatetime: saleEndStr,
      });
      await fetchEventData({ silent: true });
      setShowEditSessionModal(false);
    } catch (err) {
      console.error("Update session error:", err);
      setEditSessionError(
        err?.message ||
          err?.response?.data?.description ||
          "Không thể cập nhật phiên. Vui lòng thử lại!"
      );
    } finally {
      setSavingSession(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!sessionId) return;
    if (!confirm("Bạn có chắc muốn xóa phiên này?")) return;
    try {
      await deleteSession(sessionId);
      await fetchEventData({ silent: true });
    } catch (err) {
      console.error("Delete session error:", err);
      alert(err?.message || "Không thể xóa phiên. Vui lòng thử lại!");
    }
  };

  const handleBack = () => {
    navigate("/create-event?tab=events");
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await fetchEventData({ silent: true });
    setIsRefreshing(false);
  };

  const handleSubmitForReview = async () => {
    if (!eventId) return;
    
    setSubmitError("");
    
    // Check if event has required data
    if (!eventDetail?.mainImageUrl) {
      setSubmitError("Sự kiện phải có ảnh đại diện trước khi gửi duyệt!");
      return;
    }
    
    if (sessions.length === 0) {
      setSubmitError("Sự kiện phải có ít nhất một phiên trước khi gửi duyệt!");
      return;
    }
    
    if (!window.confirm("Bạn có chắc muốn gửi sự kiện này để duyệt? Sau khi gửi, bạn sẽ không thể chỉnh sửa cho đến khi được duyệt hoặc từ chối.")) {
      return;
    }
    
    setSubmittingForReview(true);
    try {
      await submitEventForReview(eventId);
      await fetchEventData({ silent: true });
      alert("Đã gửi sự kiện để duyệt thành công!");
    } catch (err) {
      console.error("Submit for review error:", err);
      setSubmitError(
        err?.message ||
          err?.response?.data?.description ||
          "Không thể gửi sự kiện để duyệt. Vui lòng thử lại!"
      );
    } finally {
      setSubmittingForReview(false);
    }
  };

  const statusValue = (
    eventDetail?.status ||
    eventDetail?.eventStatus ||
    "DRAFT"
  )
    .toString()
    .toUpperCase();

  const statusLabel =
    statusValue === "PUBLISHED"
      ? "Đã xuất bản"
      : statusValue === "PENDING_REVIEW"
      ? "Đang chờ duyệt"
      : statusValue === "REJECTED"
      ? "Đã từ chối"
      : statusValue === "CANCELLED" || statusValue === "CANCELED"
      ? "Đã hủy"
      : "Nháp";

  const statusClasses =
    statusValue === "PUBLISHED"
      ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
      : statusValue === "PENDING_REVIEW"
      ? "bg-blue-500/10 text-blue-300 border border-blue-500/30"
      : statusValue === "REJECTED"
      ? "bg-red-500/10 text-red-300 border border-red-500/30"
      : statusValue === "CANCELLED" || statusValue === "CANCELED"
      ? "bg-red-500/10 text-red-300 border border-red-500/30"
      : "bg-yellow-500/10 text-yellow-300 border border-yellow-500/20";

  const venue = eventDetail?.venue || eventDetail?.eventVenue || {};
  const organizer = eventDetail?.organizer || eventDetail?.eventOrganizer || {};
  const category = eventDetail?.category || eventDetail?.eventCategory || {};
  const dateStart =
    eventDetail?.startDatetime ||
    eventDetail?.startDatetimeUtc ||
    eventDetail?.startDate ||
    eventDetail?.eventStartDatetime ||
    eventDetail?.eventStartDate ||
    eventDetail?.startTime;
  const dateEnd =
    eventDetail?.endDatetime ||
    eventDetail?.endDatetimeUtc ||
    eventDetail?.endDate ||
    eventDetail?.eventEndDatetime ||
    eventDetail?.eventEndDate ||
    eventDetail?.endTime;

  const getSessionStart = (s) =>
    s?.startDatetime || s?.startTime || s?.startDate || s?.eventStartDatetime || s?.eventStartDate;
  const getSessionEnd = (s) =>
    s?.endDatetime || s?.endTime || s?.endDate || s?.eventEndDatetime || s?.eventEndDate;

  const derivedEventTimes = useMemo(() => {
    if (!Array.isArray(sessions) || sessions.length === 0) {
      return { start: dateStart, end: dateEnd };
    }
    const withStarts = sessions
      .map((s) => ({ s, start: getSessionStart(s), end: getSessionEnd(s) }))
      .filter((x) => x.start);

    if (withStarts.length === 0) {
      return { start: dateStart, end: dateEnd };
    }

    // Sort by start time
    withStarts.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
    const first = withStarts[0];

    // Find the last end among sessions that have end
    const ends = sessions
      .map((s) => getSessionEnd(s))
      .filter(Boolean)
      .map((v) => new Date(v).getTime());
    const lastEnd = ends.length ? new Date(Math.max(...ends)).toISOString() : getSessionEnd(withStarts[withStarts.length - 1].s) || dateEnd;

    return {
      start: first.start || dateStart,
      end: lastEnd || dateEnd,
    };
  }, [sessions, dateStart, dateEnd]);

  const renderSummaryCard = () => (
    <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-6">
      <div className="flex flex-col gap-4 lg:flex-row items-start justify-between">
        <div className="text-left">
          <p className="text-left text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            Thông tin sự kiện
          </p>
          <h1 className="mt-2 text-left text-3xl font-semibold text-white">
            {eventDetail?.title || eventDetail?.eventTitle || "Chưa đặt tên sự kiện"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-left text-sm text-gray-400">
            <span>
              Mã sự kiện:{" "}
              <span className="text-white">{eventDetail?.eventId || eventId}</span>
            </span>
            {category?.name || category?.categoryName ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300">
                <Tag className="h-3.5 w-3.5" />
                {category?.name || category?.categoryName}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
          {(statusValue === "DRAFT" || statusValue === "REJECTED") && (
            <button
              onClick={handleSubmitForReview}
              disabled={submittingForReview}
              className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/15 px-4 py-1.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingForReview ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                "Gửi duyệt"
              )}
            </button>
          )}
          {submitError && (
            <div className="text-xs text-red-400">{submitError}</div>
          )}
          <button
            onClick={openEditEventModal}
            disabled={statusValue === "PENDING_REVIEW" || statusValue === "PUBLISHED"}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-gray-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PencilLine className="h-4 w-4" />
            Chỉnh sửa
          </button>
          <span
            className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium ${statusClasses}`}
          >
            {statusLabel}
          </span>
          {eventDetail?.createdAt && (
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-gray-300">
              Tạo: {formatDateTime(eventDetail.createdAt)}
            </span>
          )}
          {eventDetail?.updatedAt && (
            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-gray-300">
              Cập nhật: {formatDateTime(eventDetail.updatedAt)}
            </span>
          )}
        </div>
      </div>
      {eventDetail?.description && (
        <p className="mt-4 text-left text-sm leading-relaxed text-gray-300">
          {eventDetail.description}
        </p>
      )}
    </div>
  );

  const renderOverviewDetails = () => (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <InfoTile icon={Calendar} label="Thời gian bắt đầu" value={formatDateTime(derivedEventTimes.start)} />
        <InfoTile icon={Clock} label="Thời gian kết thúc" value={formatDateTime(derivedEventTimes.end)} />
        <InfoTile
          icon={Tag}
          label="Danh mục"
          value={category?.name || category?.categoryName || "—"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <InfoTile
          icon={MapPin}
          label="Địa điểm"
          value={
            venue?.venueName ||
            venue?.name ||
            venue?.venue?.name ||
            eventDetail?.venueName ||
            eventDetail?.address ||
            "—"
          }
          helper={
            venue?.streetAddress
              ? [venue.streetAddress, venue.ward, venue.district, venue.province]
                  .filter(Boolean)
                  .join(", ")
              : eventDetail?.address || ""
          }
        />
        <InfoTile
          icon={User}
          label="Đơn vị tổ chức"
          value={
            organizer?.name ||
            organizer?.organizerName ||
            eventDetail?.organizerName ||
            "—"
          }
          helper={organizer?.contactEmail || organizer?.email || ""}
        />
      </div>

      {/* Sessions Table */}
      {sessions.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-gray-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Layers className="h-5 w-5 text-emerald-300" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-white">Phiên sự kiện</h3>
                <p className="text-xs text-gray-400">Danh sách các phiên diễn ra</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead>
                <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-3 w-[25%] text-center">Phiên</th>
                  <th className="px-6 py-3 w-[25%] text-center">Thời gian diễn ra</th>
                  <th className="px-6 py-3 w-[25%] text-center">Thời gian mở bán</th>
                  <th className="px-6 py-3 w-[15%] text-center">Trạng thái</th>
                  <th className="px-6 py-3 w-[10%] text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sessions.map((session) => {
                  const sessionStart =
                    session.startDatetime || session.startTime || session.startDate;
                  const sessionEnd =
                    session.endDatetime || session.endTime || session.endDate;
                  const saleStart =
                    session.saleStartDatetime || session.saleStartTime || session.openSaleTime;
                  const saleEnd =
                    session.saleEndDatetime || session.saleEndTime || session.closeSaleTime;
                  const normalizedStatus = String(session.status || "")
                    .toUpperCase()
                    .trim();
                  const isInactive =
                    session.isActive === false ||
                    normalizedStatus === "INACTIVE" ||
                    normalizedStatus === "CANCELLED" ||
                    normalizedStatus === "CANCELED";

                  return (
                    <tr key={session.id || session.sessionId} className="transition hover:bg-white/5">
                      <td className="px-6 py-4 text-center">
                        <p className="text-sm font-medium text-white">
                          {session.sessionName || session.name || "Phiên không tên"}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm text-gray-200">
                          {formatDateTime(sessionStart)}
                        </div>
                        <div className="text-xs text-gray-400">
                          Kết thúc: {formatDateTime(sessionEnd)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="text-sm text-gray-200">
                          {formatDateTime(saleStart)}
                        </div>
                        <div className="text-xs text-gray-400">
                          Đóng bán: {formatDateTime(saleEnd)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            isInactive
                              ? "bg-red-500/10 text-red-300 border border-red-500/30"
                              : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {isInactive ? "Tạm dừng" : "Đang hoạt động"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditSessionModal(session)}
                            className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                          >
                            Sửa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      {ticketTypes.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-gray-900/60">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <Ticket className="h-5 w-5 text-emerald-300" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-white">Gói vé & giá</h3>
                <p className="text-xs text-gray-400">Danh sách các gói vé</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead>
                <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-3 w-[25%] text-center">Tên gói vé</th>
                  <th className="px-6 py-3 w-[20%] text-center">Phiên áp dụng</th>
                  <th className="px-6 py-3 w-[20%] text-center">Giá bán</th>
                  <th className="px-6 py-3 w-[15%] text-center">Số lượng</th>
                  <th className="px-6 py-3 w-[10%] text-center">Trạng thái</th>
                  <th className="px-6 py-3 w-[10%] text-center">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ticketTypes.map((ticket) => {
                  const quantity =
                    ticket.totalQuantity ?? ticket.quantity ?? ticket.maxQuantity;
                  const currency = (ticket.currency || "VND").toString().toUpperCase();
                  const ticketStatus =
                    ticket.status || ticket.ticketStatus || (ticket.isActive === false ? "INACTIVE" : "ACTIVE");
                  const ticketInactive =
                    ticket.isActive === false ||
                    ["INACTIVE", "CANCELLED", "CANCELED"].includes(
                      String(ticketStatus).toUpperCase()
                    );

                  return (
                    <tr key={ticket.id || ticket.ticketTypeId} className="transition hover:bg-white/5">
                      <td className="px-6 py-4 text-center">
                        <p className="text-sm font-medium text-white">
                          {ticket.name || ticket.ticketName || "Gói vé không tên"}
                        </p>
                        {ticket.description && (
                          <p className="mt-1 text-xs text-gray-400">{ticket.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-300">
                        {ticket.sessionName || ticket.session?.sessionName || "—"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-semibold text-emerald-300">
                          {formatCurrency(ticket.price || 0)} {currency}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-gray-300">
                        {quantity ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                            ticketInactive
                              ? "bg-red-500/10 text-red-300 border border-red-500/30"
                              : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {ticketInactive ? "Tạm dừng" : "Đang bán"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTicketType(ticket);
                              setShowTicketModal(true);
                            }}
                            className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                          >
                            Sửa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Nội dung & Ảnh moved to its own tab */}
    </div>
  );

  const handleUpdateContent = async () => {
    setContentError("");
    setSavingContent(true);
    try {
      await updateEvent(eventId, {
        description: (contentForm.description || "").trim(),
        confirmationMessage: (contentForm.confirmationMessage || "").trim(),
      });
      await fetchEventData({ silent: true });
    } catch (err) {
      setContentError(
        err?.message || err?.response?.data?.description || "Không thể lưu nội dung. Vui lòng thử lại!"
      );
    } finally {
      setSavingContent(false);
    }
  };

  const renderContentManager = () => (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-6">
        <div className="text-left">
          <h3 className="text-left text-lg font-semibold text-white">Nội dung sự kiện</h3>
          <p className="text-left text-xs text-gray-400">Chỉnh sửa mô tả, thông điệp xác nhận</p>
        </div>
        {contentError && (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
            <AlertCircle className="h-5 w-5 text-red-300" />
            <p className="text-sm text-red-200">{contentError}</p>
          </div>
        )}
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Mô tả sự kiện</label>
            <textarea
              rows={5}
              value={contentForm.description}
              onChange={(e) => setContentForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
              placeholder="Nhập mô tả chi tiết về sự kiện..."
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Thông điệp xác nhận (tuỳ chọn)</label>
            <input
              type="text"
              value={contentForm.confirmationMessage}
              onChange={(e) => setContentForm((p) => ({ ...p, confirmationMessage: e.target.value }))}
              className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
              placeholder="Nội dung hiển thị sau khi khách đặt vé thành công"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleUpdateContent}
              disabled={savingContent}
              className="rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-white font-medium transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingContent ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lưu...
                </span>
              ) : (
                "Lưu nội dung"
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-6">
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h3 className="text-left text-lg font-semibold text-white">Hình ảnh sự kiện</h3>
            <p className="text-left text-xs text-gray-400">Tải lên ảnh để hiển thị cho sự kiện của bạn</p>
          </div>
        </div>
        {imageError && (
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
            <AlertCircle className="h-5 w-5 text-red-300" />
            <p className="text-sm text-red-200">{imageError}</p>
          </div>
        )}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
            className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white file:mr-4 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-gray-200 hover:file:bg-white/20"
          />
          <button
            type="button"
            disabled={uploadingImages || !imageFiles.length}
            onClick={async () => {
              setImageError("");
              if (!eventId) {
                setImageError("Không tìm thấy mã sự kiện hợp lệ.");
                return;
              }
              if (!imageFiles.length) {
                setImageError("Vui lòng chọn ít nhất một ảnh.");
                return;
              }
              setUploadingImages(true);
              try {
                await addEventImages(eventId, imageFiles);
                setImageFiles([]);
                await fetchEventData({ silent: true });
              } catch (err) {
                setImageError(
                  err?.message ||
                    err?.response?.data?.description ||
                    "Không thể tải ảnh lên. Vui lòng thử lại!"
                );
              } finally {
                setUploadingImages(false);
              }
            }}
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2 text-sm font-medium text-white transition enabled:hover:from-blue-600 enabled:hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploadingImages ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tải...
              </span>
            ) : (
              "Tải ảnh lên"
            )}
          </button>
        </div>
        {!!imageFiles.length && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {imageFiles.map((f, idx) => (
              <div key={idx} className="rounded-lg border border-white/10 bg-gray-900/50 p-2 text-center text-xs text-gray-300">
                {f.name}
              </div>
            ))}
          </div>
        )}

        {/* Existing images */}
        <div className="mt-6">
          <h4 className="mb-3 text-sm font-semibold text-gray-300">Ảnh hiện có</h4>
          {eventImages.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có ảnh nào.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {eventImages.map((img) => {
                // All images are now served from Cloudinary CDN with absolute URLs
                // Use imageUrl directly (it contains the Cloudinary URL)
                let url = img.imageUrl || img.url;
                
                // For backward compatibility with old local paths (though all new images use Cloudinary)
                if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
                  const apiBase = APP_CONFIG.API_BASE_URL || "";
                  const baseUrl = apiBase.replace(/\/api\/?$/, "");
                  url = `${baseUrl}${url.startsWith('/') ? url : '/' + url}`;
                }
                
                const isCover = !!(eventDetail?.mainImageUrl && (img.imageUrl || img.url) && eventDetail.mainImageUrl === (img.imageUrl || img.url));
                return (
                  <div key={img.id || url} className="group relative overflow-hidden rounded-lg border border-white/10 bg-gray-900/50">
                    <img src={url} alt="" className="h-32 w-full object-cover" />
                    {isCover && (
                      <span className="absolute left-2 top-2 rounded bg-emerald-600/80 px-2 py-0.5 text-xs font-semibold text-white">
                        Ảnh đại diện
                      </span>
                    )}
                    <div className="absolute inset-0 hidden items-center justify-center gap-2 bg-black/50 p-2 group-hover:flex">
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-xs text-white hover:bg-white/20"
                      >
                        Xem
                      </a>
                      {!isCover && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteEventImage(img.id);
                              await fetchEventData({ silent: true });
                            } catch (e) {
                              // ignore
                            }
                          }}
                          className="rounded-lg border border-red-500/30 bg-red-500/20 px-2 py-1 text-xs text-red-100 hover:bg-red-500/30"
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSessions = () => (
    <div className="rounded-2xl border border-white/10 bg-gray-900/60">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
            <Layers className="h-5 w-5 text-emerald-300" />
          </div>
          <div className="text-left">
            <h2 className="text-left text-lg font-semibold text-white">Phiên sự kiện</h2>
            <p className="text-left text-xs text-gray-400">
              Quản lý các phiên diễn ra trong sự kiện này
            </p>
          </div>
        </div>
        <button
          onClick={openSessionModal}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-medium text-emerald-200 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <PlusCircle className="h-4 w-4" />
          Thêm phiên
        </button>
      </div>
      {sessions.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-400">
          Chưa có phiên nào được tạo cho sự kiện này.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead>
              <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 w-[20%] text-center">Phiên</th>
                <th className="px-6 py-3 w-[20%] text-center">Thời gian diễn ra</th>
                <th className="px-6 py-3 w-[20%] text-center">Thời gian mở bán</th>
                <th className="px-6 py-3 w-[20%] text-center">Trạng thái</th>
                <th className="px-6 py-3 w-[20%] text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sessions.map((session) => {
                const sessionStart =
                  session.startDatetime || session.startTime || session.startDate;
                const sessionEnd =
                  session.endDatetime || session.endTime || session.endDate;
                const saleStart =
                  session.saleStartDatetime || session.saleStartTime || session.openSaleTime;
                const saleEnd =
                  session.saleEndDatetime || session.saleEndTime || session.closeSaleTime;
                const normalizedStatus = String(session.status || "")
                  .toUpperCase()
                  .trim();
                const isInactive =
                  session.isActive === false ||
                  normalizedStatus === "INACTIVE" ||
                  normalizedStatus === "CANCELLED" ||
                  normalizedStatus === "CANCELED";

                return (
                  <tr key={session.id || session.sessionId} className="transition hover:bg-white/5">
                    <td className="px-6 py-4 text-center">
                      <p className="text-sm font-medium text-white">
                        {session.sessionName || session.name || "Phiên không tên"}
                      </p>
                      {session.sessionDescription && (
                        <p className="mt-1 text-xs text-gray-400">
                          {session.sessionDescription}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm text-gray-200">
                        {formatDateTime(sessionStart)}
                      </div>
                      <div className="text-xs text-gray-400">
                        Kết thúc: {formatDateTime(sessionEnd)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm text-gray-200">
                        {formatDateTime(saleStart)}
                      </div>
                      <div className="text-xs text-gray-400">
                        Đóng bán: {formatDateTime(saleEnd)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          isInactive
                            ? "bg-red-500/10 text-red-300 border border-red-500/30"
                            : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {isInactive ? "Tạm dừng" : "Đang hoạt động"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditSessionModal(session)}
                          className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-xs text-gray-200 hover:bg-white/10 transition-colors"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(session.id || session.sessionId)}
                          className="inline-flex items-center rounded-lg border border-red-500/40 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10 transition-colors"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderTickets = () => (
    <div className="rounded-2xl border border-white/10 bg-gray-900/60">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
            <Ticket className="h-5 w-5 text-emerald-300" />
          </div>
          <div className="text-left">
            <h2 className="text-left text-lg font-semibold text-white">Gói vé & giá</h2>
            <p className="text-left text-xs text-gray-400">
              Kiểm tra các gói vé và cấu hình bán hiện có
            </p>
          </div>
        </div>
        <button
          onClick={openTicketModal}
          disabled={loading || sessions.length === 0}
          className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-200 transition hover:bg-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60"
          title={sessions.length === 0 ? "Cần tạo phiên trước khi cấu hình gói vé" : undefined}
        >
          <PlusCircle className="h-4 w-4" />
          Thêm gói vé
        </button>
      </div>
      {ticketTypes.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-400">
          Chưa có gói vé nào được cấu hình cho sự kiện này. Sử dụng nút{" "}
          <span className="font-medium text-emerald-200">Thêm gói vé</span> để bắt đầu.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead>
              <tr className="text-center text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 w-[30%] text-center">Tên gói vé</th>
                <th className="px-6 py-3 w-[20%] text-center">Phiên áp dụng</th>
                <th className="px-6 py-3 w-[20%] text-center">Giá bán</th>
                <th className="px-6 py-3 w-[15%] text-center">Số lượng</th>
                <th className="px-6 py-3 w-[15%] text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {ticketTypes.map((ticket) => {
                const quantity =
                  ticket.totalQuantity ?? ticket.quantity ?? ticket.maxQuantity;
                const currency = (ticket.currency || "VND").toString().toUpperCase();
                const ticketStatus =
                  ticket.status || ticket.ticketStatus || (ticket.isActive === false ? "INACTIVE" : "ACTIVE");
                const ticketInactive =
                  ticket.isActive === false ||
                  ["INACTIVE", "CANCELLED", "CANCELED"].includes(
                    String(ticketStatus).toUpperCase()
                  );

                return (
                  <tr key={ticket.ticketTypeId || ticket.id} className="transition hover:bg-white/5">
                    <td className="px-6 py-4 text-center">
                      <p className="text-sm font-medium text-white">
                        {ticket.ticketName || ticket.name || "Gói vé không tên"}
                      </p>
                      {ticket.ticketDescription && (
                        <p className="mt-1 text-xs text-gray-400">
                          {ticket.ticketDescription}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm text-gray-300">
                        {ticket.session?.sessionName ||
                          ticket.sessionName ||
                          ticket.sessionId ||
                          "Áp dụng cho tất cả phiên"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm text-gray-300">
                        {formatCurrency(ticket.price, currency)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="text-sm text-gray-300">
                        {quantity !== undefined ? quantity : "—"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          ticketInactive
                            ? "bg-red-500/10 text-red-300 border border-red-500/30"
                            : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {ticketInactive ? "Tạm dừng" : "Đang bán"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar mode="creator" />
      <main className="flex-1 min-h-screen ml-64 overflow-hidden">
          <AdminHeader
            title="Quản lý sự kiện"
            subtitle="Theo dõi và cập nhật thông tin chi tiết cho sự kiện của bạn"
            showStatus={false}
            align="center"
          >
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                disabled={loading || isRefreshing}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                Tải lại
              </button>
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/10"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </button>
            </div>
          </AdminHeader>
          <section className="px-8 py-6 space-y-8">
            <div className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-4">
              {tabs.map((tab) => (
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

            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-10 text-center text-sm text-gray-400">
                Đang tải thông tin sự kiện...
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/5 p-8 text-center">
                <p className="text-sm font-medium text-red-200">{error}</p>
                <button
                  onClick={handleRefresh}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
                >
                  <RefreshCw className="h-4 w-4" />
                  Thử tải lại
                </button>
              </div>
            ) : (
              <>
                {renderSummaryCard()}
                {activeTab === "overview" && renderOverviewDetails()}
                {activeTab === "content" && renderContentManager && renderContentManager()}
                {activeTab === "sessions" && renderSessions()}
                {activeTab === "tickets" && renderTickets()}
              </>
            )}
          </section>
          {showEditEventModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 bg-[#23252C]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#23252C] px-6 py-4">
                  <h2 className="text-lg font-semibold text-white">Chỉnh sửa sự kiện</h2>
                  <button
                    onClick={() => setShowEditEventModal(false)}
                    className="p-2 text-gray-400 transition hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-5 p-6">
                  {eventError && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
                      <AlertCircle className="h-5 w-5 text-red-300" />
                      <p className="text-sm text-red-200">{eventError}</p>
                    </div>
                  )}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Tên sự kiện
                    </label>
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, title: e.target.value }))}
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="Nhập tên sự kiện"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Trạng thái
                    </label>
                    <select
                      value={editForm.status}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                    >
                      <option value="DRAFT">Nháp (Draft)</option>
                      <option value="PUBLISHED">Xuất bản (Published)</option>
                      <option value="CANCELLED">Hủy (Cancelled)</option>
                    </select>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowEditEventModal(false)}
                      className="flex-1 rounded-lg bg-gray-800 px-6 py-3 text-white transition hover:bg-gray-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateEvent}
                      disabled={savingEvent}
                      className="flex-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-white font-medium transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingEvent ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang lưu...
                        </span>
                      ) : (
                        "Lưu thay đổi"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {showSessionModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 bg-[#23252C]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#23252C] px-6 py-4">
          <h2 className="text-lg font-semibold text-white">Thêm phiên mới</h2>
                  <button
                    onClick={() => setShowSessionModal(false)}
                    className="p-2 text-gray-400 transition hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-5 p-6">
                  <p className="text-sm text-gray-400">
                    Sự kiện:{" "}
                    <span className="font-medium text-white">
                      {eventDetail?.title || eventDetail?.eventTitle || eventId}
                    </span>
                  </p>
                  {sessionError && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
                      <AlertCircle className="h-5 w-5 text-red-300" />
                      <p className="text-sm text-red-200">{sessionError}</p>
                    </div>
                  )}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Tên phiên
                    </label>
                    <input
                      type="text"
                      value={sessionForm.sessionName}
                      onChange={(e) =>
                        setSessionForm((prev) => ({ ...prev, sessionName: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="VD: Phiên 1"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày bắt đầu
                      </label>
                      <input
                        type="date"
                        value={sessionForm.startDate}
                        ref={startDateRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, startDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => startDateRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn ngày"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ bắt đầu
                      </label>
                      <input
                        type="time"
                        value={sessionForm.startTime}
                        ref={startTimeRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, startTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => startTimeRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn giờ"
                      >
                        <Clock className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày kết thúc
                      </label>
                      <input
                        type="date"
                        value={sessionForm.endDate}
                        ref={endDateRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, endDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => endDateRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn ngày"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ kết thúc
                      </label>
                      <input
                        type="time"
                        value={sessionForm.endTime}
                        ref={endTimeRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, endTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => endTimeRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn giờ"
                      >
                        <Clock className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày bắt đầu mở bán
                      </label>
                      <input
                        type="date"
                        value={sessionForm.saleStartDate}
                        ref={saleStartDateRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, saleStartDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => saleStartDateRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn ngày"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ bắt đầu mở bán
                      </label>
                      <input
                        type="time"
                        value={sessionForm.saleStartTime}
                        ref={saleStartTimeRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, saleStartTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => saleStartTimeRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn giờ"
                      >
                        <Clock className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày kết thúc mở bán
                      </label>
                      <input
                        type="date"
                        value={sessionForm.saleEndDate}
                        ref={saleEndDateRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, saleEndDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => saleEndDateRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn ngày"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ kết thúc mở bán
                      </label>
                      <input
                        type="time"
                        value={sessionForm.saleEndTime}
                        ref={saleEndTimeRef}
                        onChange={(e) =>
                          setSessionForm((prev) => ({ ...prev, saleEndTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => saleEndTimeRef.current?.showPicker?.()}
                        className="absolute right-2 top-[34px] p-1 text-gray-400 hover:text-white"
                        title="Chọn giờ"
                      >
                        <Clock className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowSessionModal(false)}
                      className="flex-1 rounded-lg bg-gray-800 px-6 py-3 text-white transition hover:bg-gray-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateSession}
                      disabled={savingSession}
                      className="flex-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-white font-medium transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingSession ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang tạo...
                        </span>
                      ) : (
                        "Tạo phiên"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {showTicketModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 bg-[#23252C]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#23252C] px-6 py-4">
                  <h2 className="text-lg font-semibold text-white">Tạo gói vé mới</h2>
                  <button
                    onClick={() => setShowTicketModal(false)}
                    className="p-2 text-gray-400 transition hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-5 p-6">
                  <p className="text-sm text-gray-400">
                    Sự kiện:{" "}
                    <span className="font-medium text-white">
                      {eventDetail?.title || eventDetail?.eventTitle || eventId}
                    </span>
                  </p>
                  {sessions.length === 0 && (
                    <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-200">
                      Cần tạo ít nhất một phiên trước khi cấu hình gói vé.
                    </div>
                  )}
                  {ticketError && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
                      <AlertCircle className="h-5 w-5 text-red-300" />
                      <p className="text-sm text-red-200">{ticketError}</p>
                    </div>
                  )}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Phiên áp dụng
                    </label>
                    <select
                      value={ticketForm.sessionId}
                      onChange={(e) =>
                        setTicketForm((prev) => ({ ...prev, sessionId: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                    >
                      <option value="">-- Chọn phiên --</option>
                      {sessions.map((session) => (
                        <option key={session.id || session.sessionId} value={session.id || session.sessionId}>
                          {session.sessionName || session.name || session.sessionId || session.id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Tên gói vé
                    </label>
                    <input
                      type="text"
                      value={ticketForm.ticketName}
                      onChange={(e) =>
                        setTicketForm((prev) => ({ ...prev, ticketName: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="VD: VIP, Standard..."
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Mô tả (tuỳ chọn)
                    </label>
                    <textarea
                      rows={3}
                      value={ticketForm.ticketDescription}
                      onChange={(e) =>
                        setTicketForm((prev) => ({ ...prev, ticketDescription: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="Mô tả ngắn cho gói vé"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giá vé
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={ticketForm.price}
                        onChange={(e) =>
                          setTicketForm((prev) => ({ ...prev, price: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                        placeholder="VD: 300000"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Tiền tệ
                      </label>
                      <input
                        type="text"
                        value={ticketForm.currency}
                        onChange={(e) =>
                          setTicketForm((prev) => ({ ...prev, currency: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                        placeholder="VND"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Số lượng tổng
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={ticketForm.totalQuantity}
                      onChange={(e) =>
                        setTicketForm((prev) => ({ ...prev, totalQuantity: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="VD: 100"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowTicketModal(false)}
                      className="flex-1 rounded-lg bg-gray-800 px-6 py-3 text-white transition hover:bg-gray-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateTicket}
                      disabled={savingTicket || sessions.length === 0}
                      className="flex-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-white font-medium transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingTicket ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang tạo...
                        </span>
                      ) : (
                        "Tạo gói vé"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {showEditSessionModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
              <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-white/10 bg-[#23252C]">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#23252C] px-6 py-4">
                  <h2 className="text-lg font-semibold text-white">Sửa phiên</h2>
                  <button
                    onClick={() => setShowEditSessionModal(false)}
                    className="p-2 text-gray-400 transition hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-5 p-6">
                  {editSessionError && (
                    <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3">
                      <AlertCircle className="h-5 w-5 text-red-300" />
                      <p className="text-sm text-red-200">{editSessionError}</p>
                    </div>
                  )}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-300">
                      Tên phiên
                    </label>
                    <input
                      type="text"
                      value={editSessionForm.sessionName}
                      onChange={(e) =>
                        setEditSessionForm((prev) => ({ ...prev, sessionName: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none transition-colors"
                      placeholder="VD: Phiên 1"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày bắt đầu
                      </label>
                      <input
                        type="date"
                        value={editSessionForm.startDate}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, startDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ bắt đầu
                      </label>
                      <input
                        type="time"
                        value={editSessionForm.startTime}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, startTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày kết thúc
                      </label>
                      <input
                        type="date"
                        value={editSessionForm.endDate}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, endDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ kết thúc
                      </label>
                      <input
                        type="time"
                        value={editSessionForm.endTime}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, endTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày bắt đầu mở bán
                      </label>
                      <input
                        type="date"
                        value={editSessionForm.saleStartDate}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, saleStartDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ bắt đầu mở bán
                      </label>
                      <input
                        type="time"
                        value={editSessionForm.saleStartTime}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, saleStartTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Ngày kết thúc mở bán
                      </label>
                      <input
                        type="date"
                        value={editSessionForm.saleEndDate}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, saleEndDate: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div className="relative">
                      <label className="mb-2 block text-sm font-medium text-gray-300">
                        Giờ kết thúc mở bán
                      </label>
                      <input
                        type="time"
                        value={editSessionForm.saleEndTime}
                        onChange={(e) =>
                          setEditSessionForm((prev) => ({ ...prev, saleEndTime: e.target.value }))
                        }
                        className="w-full rounded-lg border border-white/10 bg-gray-900/50 px-4 py-2 text-white focus:border-emerald-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowEditSessionModal(false)}
                      className="flex-1 rounded-lg bg-gray-800 px-6 py-3 text-white transition hover:bg-gray-700"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateSession}
                      disabled={savingSession}
                      className="flex-1 rounded-lg bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-3 text-white font-medium transition-all hover:from-green-600 hover:to-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {savingSession ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Đang lưu...
                        </span>
                      ) : (
                        "Lưu thay đổi"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
    </div>
  );
};

const InfoTile = ({ icon: Icon, label, value, helper }) => (
  <div className="rounded-2xl border border-white/10 bg-gray-900/60 p-5 text-left">
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
        <Icon className="h-5 w-5 text-emerald-300" />
      </div>
      <div>
        <p className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
          {label}
        </p>
        <p className="mt-1 text-left text-sm font-medium text-white">{value || "—"}</p>
        {helper && <p className="mt-1 text-left text-xs text-gray-400">{helper}</p>}
      </div>
    </div>
  </div>
);

export default EditEvent;

