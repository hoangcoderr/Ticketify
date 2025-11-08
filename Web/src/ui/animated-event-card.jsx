import React from "react";
import { motion } from "framer-motion";

export default function AnimatedEventCard({ event, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      whileHover={{
        scale: 1.05,
        rotateY: 5,
        boxShadow: "0 10px 25px rgba(255,255,255,0.15)",
      }}
      className="overflow-hidden cursor-pointer rounded-xl"
      onClick={() => onClick?.(event)}
    >
      {/* Bạn dùng event.image hoặc thumbnail */}
      <img
        src={event.image}
        alt={event.title}
        className="object-cover w-64 h-80"
      />
      <div className="absolute inset-0 flex items-end p-4 transition-all duration-500 opacity-0 rounded-xl bg-gradient-to-t from-black/80 to-transparent hover:opacity-100">
        <p className="text-lg font-semibold text-white">{event.title}</p>
      </div>
    </motion.div>
  );
}
