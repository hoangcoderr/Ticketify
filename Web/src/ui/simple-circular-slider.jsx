import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function SimpleCircularSlider({
  items = [],
  onItemClick,
  bendAmount = 2,
  itemSize = 160,
  rotationSpeed = 60, // Tăng để rotation mượt hơn
  containerHeight = 700,
}) {
  const [rotationOffset, setRotationOffset] = useState(0);
  const containerRef = useRef(null);
  const animationFrameRef = useRef(null);

  const displayItems = useMemo(() => (items.length > 0 ? items : []), [items]);
  const itemCount = displayItems.length;

  // 🎯 Tối ưu: Dùng requestAnimationFrame thay vì setInterval
  useEffect(() => {
    if (itemCount === 0) return;

    let lastTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000; // Convert to seconds
      lastTime = now;

      setRotationOffset((prev) => (prev + delta * (360 / rotationSpeed)) % 360);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [rotationSpeed, itemCount]);

  // Calculate circular arc position for each item
  const getItemPosition = (index) => {
    if (itemCount === 0) return {};

    const anglePerItem = (Math.PI * 2) / itemCount;
    const baseAngle = (index / itemCount) * Math.PI * 2;
    const rotationAngle = (rotationOffset * Math.PI * 2) / 360;
    const angle = baseAngle + rotationAngle;

    const radius = 350;
    const x = Math.sin(angle) * radius;
    const y = Math.cos(angle) * radius - radius;
    const z = Math.cos(angle) * radius;
    const rotateZ = (angle * 180) / Math.PI;

    return {
      x,
      y,
      z,
      rotateZ,
      scale: 0.6 + (Math.cos(angle) + 1) * 0.2,
      opacity: 0.5 + Math.cos(angle) * 0.5,
    };
  };

  if (!displayItems.length) {
    return (
      <div
        className="flex items-center justify-center w-full rounded-2xl"
        style={{
          height: `${containerHeight}px`,
          backgroundColor: "rgba(156, 163, 175, 0.2)",
        }}
      >
        <p className="text-gray-400">No items to display</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden bg-black/40 rounded-2xl"
      style={{ height: `${containerHeight}px`, perspective: "1000px" }}
      ref={containerRef}
    >
      {/* 3D Circular Container */}
      <div className="relative flex items-center justify-center w-full h-full">
        <div
          style={{
            transformStyle: "preserve-3d",
            position: "relative",
            width: "100%",
            height: "100%",
          }}
        >
          <AnimatePresence>
            {displayItems.map((item, index) => {
              const pos = getItemPosition(index);

              return (
                <motion.div
                  key={`${item.id}-${index}`}
                  className="absolute"
                  style={{
                    left: "40%",
                    top: "50%",
                    transformOrigin: "center center",
                    transform: "translateX(-40%) translateY(-50%)",
                  }}
                  animate={{
                    x: pos.x,
                    y: pos.y,
                    scale: pos.scale,
                    opacity: pos.opacity,
                    rotateZ: pos.rotateZ,
                    zIndex: Math.round(pos.z),
                  }}
                  transition={{
                    duration: 0.05, // Giảm duration để smooth hơn
                    ease: "linear",
                  }}
                  initial={{
                    x: pos.x,
                    y: pos.y,
                    scale: 0.5,
                    opacity: 0,
                  }}
                >
                  <motion.button
                    onClick={() => onItemClick?.(item)}
                    className="relative overflow-hidden transition-shadow rounded-lg shadow-lg group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 hover:shadow-xl"
                    style={{ width: "320px", height: "420px" }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {/* Image */}
                    <img
                      src={
                        item.mainImageUrl ||
                        item.image ||
                        item.poster ||
                        item.thumbnail ||
                        "https://via.placeholder.com/160x224?text=No+Image"
                      }
                      alt={item.title || item.name || "Item"}
                      className="object-cover w-full h-full"
                      loading="lazy"
                    />

                    {/* Overlay */}
                    <div className="absolute inset-0 flex items-end p-4 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent group-hover:opacity-100">
                      <h3 className="text-sm font-semibold text-white line-clamp-2">
                        {item.title || item.name || "Untitled"}
                      </h3>
                    </div>

                    {/* Shine effect on hover */}
                    <div className="absolute inset-0 transition-opacity duration-300 opacity-0 group-hover:opacity-20 bg-gradient-to-br from-white to-transparent" />
                  </motion.button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
