import React, { useRef, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import SimpleCircularSlider from "../ui/simple-circular-slider";

function InfinityCircularSection({
  title,
  events = [],
  loading = false,
  onEventClick,
}) {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });

  const memoizedEvents = useMemo(() => events || [], [events]);

  if (loading) {
    return (
      <motion.section
        ref={sectionRef}
        className="w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      ></motion.section>
    );
  }

  // ==============================
  // ⚠️ Empty State
  // ==============================
  if (!memoizedEvents.length) {
    return (
      <motion.section
        ref={sectionRef}
        className="w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <SectionHeader title={title} isInView={false} />
        <div className="flex items-center justify-center h-[500px] text-gray-400 text-lg font-medium">
          Không có sự kiện nào
        </div>
      </motion.section>
    );
  }

  // ==============================
  // ✨ Main Content
  // ==============================
  return (
    <motion.section
      ref={sectionRef}
      className="relative w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <SectionHeader title={title} isInView={isInView} />

      <motion.div
        className="relative w-full overflow-hidden"
        initial={{ y: 30, opacity: 0 }}
        animate={isInView ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
        transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
      >
        <div className="relative min-h-[600px] md:min-h-[650px] flex justify-center items-start pt-6 md:pt-8">
          <SimpleCircularSlider
            items={memoizedEvents}
            onItemClick={onEventClick}
          />
        </div>
      </motion.div>
    </motion.section>
  );
}

// ==============================
// 🧱 Section Header
// ==============================
const SectionHeader = React.memo(({ title, isInView }) => (
  <motion.h2
    className="relative z-10 mb-6 text-2xl font-bold text-left text-white md:text-3xl"
    initial={{ y: -20, opacity: 0 }}
    animate={isInView ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
  >
    {title}
    <motion.div
      className="absolute left-0 h-1 bg-[#a1eb34] rounded-full -bottom-2"
      initial={{ width: 0 }}
      animate={isInView ? { width: "60px" } : { width: 0 }}
      transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
    />
  </motion.h2>
));
SectionHeader.displayName = "SectionHeader";

export default InfinityCircularSection;
