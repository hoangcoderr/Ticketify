import React from "react";
import { motion } from "framer-motion";

// Import SVG numbers
import number1 from "../../../assets/images/top-numbers/number_001.svg";
import number2 from "../../../assets/images/top-numbers/number_002.svg";
import number3 from "../../../assets/images/top-numbers/number_003.svg";
import number4 from "../../../assets/images/top-numbers/number_004.svg";
import number5 from "../../../assets/images/top-numbers/number_006.svg";
import number6 from "../../../assets/images/top-numbers/number_006.svg";
import number7 from "../../../assets/images/top-numbers/number_007.svg";
import number8 from "../../../assets/images/top-numbers/number_008.svg";
import number9 from "../../../assets/images/top-numbers/number_009.svg";
import number10 from "../../../assets/images/top-numbers/number_010.svg";

// Map SVG numbers
const SVG_NUMBERS = {
  1: number1,
  2: number2,
  3: number3,
  4: number4,
  5: number5,
  6: number6,
  7: number7,
  8: number8,
  9: number9,
  10: number10, // Fallback
};

const Top10Card = ({ event, index, onClick }) => {
  const [imageError, setImageError] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const svgNumber = SVG_NUMBERS[index + 1] || number1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      onClick={() => onClick?.(event)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative cursor-pointer"
    >
      {/* Card Container - SVG + Event Image Side by Side */}
      <div className="relative flex items-center gap-0 p-3 overflow-visible transition-all duration-300 rounded-lg backdrop-blur-sm md:gap-0 md:p-4">
        {/* SVG Number - Left Side */}
        <div
          className={`relative z-10 flex-shrink-0 transition-opacity duration-300 size-36 ${
            isHovered ? "opacity-100" : "opacity-60"
          }`}
        >
          <img
            src={svgNumber}
            alt={`Number ${index + 1}`}
            className="object-contain w-full h-full"
          />
        </div>

        {/* Event Image - Right Side with Overlay - Overlapping */}
        <div
          className="relative flex-shrink-0 overflow-visible shadow-lg"
          style={{
            width: "200px",
            height: "254px",
            marginLeft: "-30px",
            zIndex: 20,
          }}
        >
          <img
            src={
              imageError
                ? "https://via.placeholder.com/300x400/1a1a1a/666?text=No+Image"
                : event.mainImageUrl || event.image || "https://via.placeholder.com/300x400/1a1a1a/666?text=No+Image"
            }
            alt={event.title || "Sự kiện"}
            className={`object-cover w-full h-full transition-transform duration-500 ${
              isHovered ? "scale-110" : "scale-100"
            }`}
            onError={() => setImageError(true)}
            loading="lazy"
          />

          {/* Overlay on hover */}
          <div
            className={`absolute inset-0 transition-all duration-500 ${
              isHovered ? "opacity-100 scale-110" : "opacity-0 scale-100"
            } bg-gradient-to-t from-black/20 to-transparent`}
            style={{ transformOrigin: "center" }}
          />

          {/* VIP Badge */}
          {event.badge && (
            <div className="absolute top-1 right-1 px-1 py-0.5 text-xs font-bold text-white rounded bg-gradient-to-r from-yellow-600 to-yellow-500">
              {event.badge}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Top10Card;
