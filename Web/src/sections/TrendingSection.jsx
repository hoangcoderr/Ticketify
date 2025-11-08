import React, { useMemo, useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import Top10Card from "../components/cards/event-card/TrendingCard";

export default function Top10TrendingSection({
  title = "TOP 10 VieON",
  events = [],
  onEventClick,
  loading,
  autoScrollInterval = 30,
}) {
  const sectionRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });

  // lấy top 10
  const top10Events = useMemo(() => events.slice(0, 10) || [], [events]);

  const loopedEvents = useMemo(
    () => [...top10Events, ...top10Events],
    [top10Events]
  );

  // auto scroll loop
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || top10Events.length === 0) return;

    let scrollSpeed = 1;
    let req;

    const smoothScroll = () => {
      if (!isPaused) {
        container.scrollLeft += scrollSpeed;
        // reset khi hết nửa
        if (container.scrollLeft >= container.scrollWidth / 2) {
          container.scrollLeft = 0;
        }
      }
      req = requestAnimationFrame(smoothScroll);
    };

    req = requestAnimationFrame(smoothScroll);
    return () => cancelAnimationFrame(req);
  }, [isPaused, top10Events]);

  if (loading) {
    return (
      <section ref={sectionRef} className="space-y-6">
        <div className="space-y-2">
          <div className="w-48 h-8 rounded bg-gray-800/50 animate-pulse" />
          <div className="h-4 rounded w-96 bg-gray-800/30 animate-pulse" />
        </div>
        <div className="grid gap-4 md:gap-5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-lg bg-gray-800/50 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (!top10Events.length) {
    return (
      <section className="py-12 text-center">
        <p className="text-gray-400">Không có sự kiện nào</p>
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="space-y-6 overflow-hidden">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 space-y-1"
      >
        <h2 className="relative inline-block text-2xl font-bold text-white md:text-3xl">
          {title}
          <motion.div
            className="absolute left-0 h-1 bg-[#a1eb34] rounded-full -bottom-2"
            initial={{ width: 0 }}
            animate={isInView ? { width: "60px" } : { width: 0 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
          />
        </h2>
      </motion.div>

      {/* Scroll Container */}
      <div
        className="relative overflow-hidden group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto overflow-y-hidden md:gap-5 scrollbar-hide scroll-smooth"
          style={{
            scrollBehavior: "auto",
            willChange: "transform",
            overflowY: "hidden",
          }}
        >
          {loopedEvents.map((event, i) => (
            <div key={i} className="flex-shrink-0">
              <Top10Card event={event} index={i % 10} onClick={onEventClick} />
            </div>
          ))}
        </div>

        {/* gradient overlay để tạo cảm giác liền mạch */}
        <div className="absolute top-0 left-0 w-20 h-full pointer-events-none bg-gradient-to-r from-black via-black/60 to-transparent" />
        <div className="absolute top-0 right-0 w-20 h-full pointer-events-none bg-gradient-to-l from-black via-black/60 to-transparent" />
      </div>
    </section>
  );
}
