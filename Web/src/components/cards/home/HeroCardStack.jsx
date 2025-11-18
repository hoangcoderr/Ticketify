import React, { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PlayIcon from "../../icons/PlayIcon";
import InfoIcon from "../../icons/InfoIcon";
import { APP_CONFIG } from "../../../utils/constants";

const FALLBACK_IMAGE =
  "https://via.placeholder.com/1920x1080/111/555?text=Ticketify+Event";

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  const apiBase = APP_CONFIG.API_BASE_URL || "";

  if (imagePath.startsWith("/uploads")) {
    const eventOrigin = apiBase.includes("localhost:8000")
      ? "http://localhost:8081"
      : apiBase.replace(/\/api\/?$/, "");
    return `${eventOrigin}${imagePath}`;
  }

  if (imagePath.startsWith("uploads/")) {
    const eventOrigin = apiBase.includes("localhost:8000")
      ? "http://localhost:8081"
      : apiBase.replace(/\/api\/?$/, "");
    return `${eventOrigin}/${imagePath}`;
  }

  if (imagePath.startsWith("/")) {
    const baseUrl = apiBase.replace("/api", "");
    return `${baseUrl}${imagePath}`;
  }

  return imagePath;
};

const normalizeEvent = (event) => {
  if (!event) return null;

  const primaryImage =
    event.mainImageUrl ||
    event.mainImage ||
    event.image ||
    event.images?.[0]?.imageUrl;

  return {
    ...event,
    heroImage: getImageUrl(primaryImage) || FALLBACK_IMAGE,
    heroTitle: event.title || event.name || "Sự kiện nổi bật",
    heroSubtitle:
      event.subtitle ||
      event.tagline ||
      event.summary ||
      event.venue?.name ||
      "",
    heroDescription:
      event.description ||
      event.shortDescription ||
      "Khám phá những sự kiện nổi bật nhất trên Ticketify.",
    heroCategory:
      event.categoryName ||
      event.category?.name ||
      event.category ||
      "SỰ KIỆN NỔI BẬT",
  };
};

function HeroCardStack({ events, loading, onEventClick }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for right, -1 for left
  const autoplayIntervalRef = useRef(null);

  const displayEvents = useMemo(() => {
    if (!Array.isArray(events)) return [];
    return events
      .map(normalizeEvent)
      .filter(Boolean)
      .slice(0, 4);
  }, [events]);

  const currentEvent = useMemo(
    () => displayEvents[currentSlide] || null,
    [displayEvents, currentSlide]
  );

  const handleViewNow = useCallback(() => {
    onEventClick?.(currentEvent);
  }, [currentEvent, onEventClick]);

  const handleExploreMore = useCallback(() => {
    window.location.href = "/search";
  }, []);

  const handleIndicatorClick = useCallback((index) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  }, [currentSlide]);

  // Auto-play slideshow
  useEffect(() => {
    if (displayEvents.length <= 1) return;

    autoplayIntervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => {
        const next = (prev + 1) % displayEvents.length;
        setDirection(1);
        return next;
      });
    }, 5000);

    return () => {
      if (autoplayIntervalRef.current) {
        clearInterval(autoplayIntervalRef.current);
      }
    };
  }, [displayEvents.length]);
  if (loading || !events || events.length === 0) {
    return (
      <motion.div
        className="relative flex items-center justify-center w-full h-screen bg-gradient-to-br from-black via-purple-950/20 to-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="text-center">
          <motion.div
            className="inline-block w-12 h-12 mb-3 border-blue-500 rounded-full border-3 border-t-transparent animate-spin"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <motion.p
            className="text-base text-white/60"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Đang tải...
          </motion.p>
        </div>
      </motion.div>
    );
  }

  return (
    <section className="relative w-full h-screen overflow-hidden bg-black">
      {/* Background Slideshow - Smooth transitions with movement */}
      <AnimatePresence mode="wait" custom={direction}>
        {displayEvents[currentSlide] && (
          <motion.div
            key={currentSlide}
            className="absolute inset-0 overflow-hidden"
            custom={direction}
            initial={{ opacity: 0, x: direction * 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -100 }}
            transition={{ duration: 1, ease: "easeInOut" }}
          >
            <motion.img
              src={displayEvents[currentSlide].heroImage}
              alt={displayEvents[currentSlide].heroTitle}
              className="object-cover w-full h-full"
              initial={{ scale: 1.1, x: 0 }}
              animate={{
                scale: [1.1, 1.15, 1.1],
                x: [-50, 50, -50],
              }}
              transition={{
                scale: {
                  duration: 15,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
                x: {
                  duration: 20,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }}
            />
            {/* Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/30"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content Container */}
      <div className="relative z-10 flex items-center justify-center h-full">
        {/* Text Content */}
        <motion.div
          className="w-full px-8 text-center md:px-16 lg:px-24"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Badge */}
            <motion.div
              className="flex items-center justify-center gap-3"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <span className="px-3 py-1 text-xs font-bold text-black bg-[#22c55e] rounded">
                {currentEvent?.heroCategory || "SỰ KIỆN NỔI BẬT"}
              </span>
              <span className="px-3 py-1 text-xs font-bold text-white border-2 border-white rounded">
                HD
              </span>
            </motion.div>

            {/* Main Title */}
            <motion.div
              className="space-y-4"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h1 className="text-5xl font-bold leading-tight text-white md:text-6xl lg:text-7xl">
                {currentEvent?.heroTitle || "Khám Phá Sự Kiện"}
              </h1>
              <p className="text-xl leading-relaxed text-gray-300 md:text-2xl">
                {currentEvent?.heroSubtitle ||
                  "Trải nghiệm những sự kiện đẳng cấp nhất"}
              </p>
            </motion.div>

            {/* Description */}
            <motion.p
              className="max-w-xl text-base leading-relaxed text-gray-300 md:text-lg"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {currentEvent?.description ||
                currentEvent?.heroDescription ||
                "Với công nghệ đặt vé hiện đại và tiện lợi, chúng tôi mang đến cho bạn những trải nghiệm tuyệt vời nhất."}
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              className="flex flex-wrap justify-center gap-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <motion.button
                onClick={handleViewNow}
                className="flex items-center gap-2 px-8 py-3 text-base font-semibold text-black transition-all bg-white rounded-lg hover:bg-gray-200"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PlayIcon className="w-5 h-5 fill-black" />
                Xem ngay
              </motion.button>
              <motion.button
                onClick={handleExploreMore}
                className="flex items-center gap-2 px-8 py-3 text-base font-semibold text-white transition-all border-2 border-white rounded-lg bg-white/10 backdrop-blur-sm hover:bg-white/20"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <InfoIcon className="w-5 h-5" />
                Khám phá thêm
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Slide Indicators */}
      <motion.div
        className="absolute z-30 flex gap-2 -translate-x-1/2 bottom-20 left-1/2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
      >
        {displayEvents.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => handleIndicatorClick(index)}
            className={`h-1 rounded-full transition-all ${
              index === currentSlide
                ? "w-12 bg-white"
                : "w-8 bg-white/40 hover:bg-white/60"
            }`}
            aria-label={`Go to slide ${index + 1}`}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
          />
        ))}
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute z-30 -translate-x-1/2 bottom-8 left-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex flex-col items-center gap-2">
          <p className="text-xs tracking-wider text-gray-400">CUỘN XUỐNG</p>
          <motion.div
            className="w-px h-8 bg-gradient-to-b from-gray-400 to-transparent"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </section>
  );
}

export default HeroCardStack;
