import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import EventCard from "../components/cards/event-card/EventCard";

function CurvedGridSection({
  title,
  events = [],
  loading = false,
  onEventClick,
  autoInterval = 3000,
}) {
  const [current, setCurrent] = useState(Math.floor(events.length / 2));
  const [isPaused, setIsPaused] = useState(false);
  const autoplayIntervalRef = useRef(null);
  const length = events.length;

  const goToNext = () => {
    setCurrent((prev) => (prev + 1) % length);
  };

  useEffect(() => {
    if (length <= 1) return;

    if (!isPaused) {
      autoplayIntervalRef.current = setInterval(goToNext, autoInterval);
    }
    return () => {
      if (autoplayIntervalRef.current) {
        clearInterval(autoplayIntervalRef.current);
      }
    };
  }, [isPaused, current, length, autoInterval]);

  const changeSlide = (newIndex) => {
    const newSafeIndex = (newIndex + length) % length;
    setCurrent(newSafeIndex);
    if (autoplayIntervalRef.current) {
      clearInterval(autoplayIntervalRef.current);
    }
    if (!isPaused) {
      autoplayIntervalRef.current = setInterval(goToNext, autoInterval);
    }
  };

  const onDragEnd = (event, info) => {
    const dragThreshold = 75;
    const dragOffset = info.offset.x;
    if (dragOffset > dragThreshold) {
      changeSlide(current - 1);
    } else if (dragOffset < -dragThreshold) {
      changeSlide(current + 1);
    }
  };

  if (loading)
    return (
      <div className="h-[480px] flex items-center justify-center text-gray-400">
        Đang tải sự kiện...
      </div>
    );

  if (!length)
    return (
      <div className="h-[480px] flex items-center justify-center text-gray-400">
        Không có sự kiện nào
      </div>
    );

  const visibleCount = length >= 5 ? 5 : 3;
  const sideCount = Math.floor(visibleCount / 2);

  return (
    <div
      className="relative w-full overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <motion.h2
        className="relative z-10 ml-10 text-2xl font-bold text-left text-white md:text-3xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {title}
        <motion.div
          className="absolute left-0 h-1 bg-[#22c55e] rounded-full -bottom-2"
          initial={{ width: 0 }}
          animate={{ width: "60px" }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </motion.h2>

      <div className="relative flex items-center justify-center mt-8">
        {/* Nút trái */}
        <motion.button
          onClick={() => changeSlide(current - 1)}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className="absolute left-0 z-[5] p-2 text-white rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </motion.button>

        {/* Carousel Container với Drag */}
        <div className="relative flex items-center justify-center w-full max-w-7xl h-[380px] overflow-hidden">
          <motion.div
            className="flex items-center justify-center w-full h-full"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
          >
            {Array.from({ length }).map((_, idx) => {
              let distance = idx - current;
              if (distance > length / 2) distance -= length;
              if (distance < -length / 2) distance += length;
              const abs = Math.abs(distance);

              if (abs > sideCount) return null;

              const spacing = visibleCount === 5 ? 300 : 340;
              const x = distance * spacing;
              const scale = abs === 0 ? 1.2 : abs === 1 ? 0.9 : 0.75;
              const opacity = 1 - abs * 0.3;
              const zIndex = 10 - abs;
              const event = events[idx];
              const isCenter = abs === 0;

              return (
                <motion.div
                  key={event?.id || idx}
                  className="absolute"
                  animate={{ x, scale, opacity }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 30,
                  }}
                  style={{ zIndex }}
                >
                  <motion.div
                    initial={{ opacity: 0.9, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    style={{
                      width: abs === 0 ? 340 : abs === 1 ? 280 : 240,
                      pointerEvents: abs > sideCount ? "none" : "auto",
                    }}
                    className={`relative ${isCenter ? "drop-shadow-lg" : ""}`}
                  >
                    {/* Glow effect */}
                    {isCenter && (
                      <motion.div
                        className="absolute opacity-0 -inset-3 bg-white/30 rounded-2xl -z-10 blur-xl"
                        animate={{ opacity: [0.2, 0.4, 0.2] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      />
                    )}

                    <div className="relative">
                      <EventCard
                        event={event}
                        variant="home"
                        onClick={() => onEventClick?.(event)}
                      />
                      {/* HOT Badge */}
                      {isCenter && (
                        <motion.div
                          className="absolute z-[3] -top-3 -right-3"
                          animate={{ rotate: [0, 5, -5, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <div className="px-3 py-1 text-xs font-bold text-white border rounded-full shadow-lg bg-gradient-to-r from-red-500 to-orange-500 shadow-red-500/50 border-red-300/50">
                            HOT
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Nút phải */}
        <motion.button
          onClick={() => changeSlide(current + 1)}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-0 z-[5] p-2 text-white rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </motion.button>
      </div>
    </div>
  );
}

export default CurvedGridSection;
