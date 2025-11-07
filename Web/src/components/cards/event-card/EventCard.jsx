import React, { useState, useRef, useEffect, memo } from "react";

const EventCard = memo(({ event, onClick, variant = "home" }) => {
  const [imageError, setImageError] = useState(false);
  const cardRef = useRef(null);

  if (!event) return null;

  if (variant === "home") {
    return (
      <div
        ref={cardRef}
        onClick={onClick}
        className="relative flex-shrink-0 cursor-pointer w-80 md:w-96 group/card"
        style={{ overflow: "visible" }}
      >
        {/* Main Card */}
        <div className="relative overflow-hidden transition-all duration-300 ease-out rounded-lg hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20">
          {/* Image */}
          <div className="relative w-full overflow-hidden rounded-lg aspect-video">
            <img
              src={
                imageError
                  ? "https://via.placeholder.com/640x360/1a1a1a/666?text=No+Image"
                  : event.image
              }
              alt={event.title || "Sự kiện"}
              className="object-cover w-full h-full transition-transform duration-500 group-hover/card:scale-110"
              onError={() => setImageError(true)}
              loading="lazy"
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 transition-all duration-500 ease-out opacity-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent group-hover/card:opacity-100" />

            {/* Play Icon */}
            <div className="absolute transition-all duration-500 ease-out transform -translate-x-1/2 -translate-y-1/2 opacity-0 left-1/2 top-1/2 group-hover/card:opacity-100 group-hover/card:scale-110">
              <div className="flex items-center justify-center w-16 h-16 transition-all duration-300 bg-white rounded-full shadow-2xl bg-opacity-90 hover:bg-opacity-100 hover:scale-110 backdrop-blur-sm">
                <svg
                  className="w-8 h-8 text-black transition-transform duration-200 hover:scale-110"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 🔹 GRID variant: dùng trong trang danh sách
  return (
    <div
      className="cursor-pointer group"
      onClick={() => onClick && onClick(event)}
    >
      <div className="overflow-hidden transition-all duration-300 bg-gray-900/80 backdrop-blur-md border border-gray-700/40 rounded-lg hover:border-green-500/50 shadow-lg hover:shadow-green-500/20 hover:shadow-xl">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden">
          <img
            src={
              imageError
                ? "https://via.placeholder.com/300x400/1a1a1a/666?text=No+Image"
                : event.image
            }
            alt={event.title || "Sự kiện"}
            className="object-cover w-full h-full transition-transform duration-500 transform group-hover:scale-110"
            onError={() => setImageError(true)}
            loading="lazy"
          />
          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/60 via-transparent to-transparent group-hover:opacity-100" />
        </div>

        {/* Info */}
        <div className="p-3 space-y-2 bg-gradient-to-b from-black/70 to-black/80 backdrop-blur-md">
          <h3 className="text-white text-sm font-semibold line-clamp-2 group-hover:text-green-400 transition-colors min-h-[2.5rem]">
            {event.title}
          </h3>
          {event.price !== undefined && event.price !== null && (
            <div className="flex items-center justify-between pt-2 border-t border-gray-800/40">
              <span className="text-xs text-gray-500">
                {event.isFree ? "Miễn phí" : "Từ"}
              </span>
              <span className="text-base font-bold text-green-500 group-hover:text-green-400 transition-colors">
                {event.isFree
                  ? "Miễn phí"
                  : typeof event.price === "number"
                  ? `${event.price.toLocaleString()}₫`
                  : event.price}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

EventCard.displayName = "EventCard";
export default EventCard;
