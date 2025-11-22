import React, { useState, useRef, useEffect, memo } from "react";
import { APP_CONFIG } from "../../../utils/constants";

// Helper function to get full image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) {
    return null;
  }
  
  // If already a full URL (starts with http:// or https://), return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  const apiBase = APP_CONFIG.API_BASE_URL || "";
  
  // If imagePath is a relative path starting with /uploads/, serve via event-service directly in dev
  // or via gateway in production
  if (imagePath.startsWith("/uploads")) {
    // In dev mode, connect directly to event-service (port 8081)
    // In production, use gateway
    const eventOrigin = apiBase.includes("localhost:8000") 
      ? "http://localhost:8081"  // Direct to event-service in dev
      : apiBase.replace(/\/api\/?$/, ""); // Gateway in production
    return `${eventOrigin}${imagePath}`;
  } else if (imagePath.startsWith("uploads/")) {
    const eventOrigin = apiBase.includes("localhost:8000") 
      ? "http://localhost:8081"
      : apiBase.replace(/\/api\/?$/, "");
    return `${eventOrigin}/${imagePath}`;
  }
  
  // If relative path (starts with /), prepend API base URL
  if (imagePath.startsWith('/')) {
    // Remove /api from base URL if present, then add the image path
    const baseUrl = apiBase.replace('/api', '');
    return `${baseUrl}${imagePath}`;
  }
  
  // Otherwise return as is
  return imagePath;
};

const EventCard = memo(({ event, onClick, variant = "home" }) => {
  const [imageError, setImageError] = useState(false);
  const cardRef = useRef(null);

  if (!event) return null;
  
  // Get image URL with proper base URL
  const imageUrl = getImageUrl(event.mainImageUrl || event.image);
  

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
                  : imageUrl || "https://via.placeholder.com/640x360/1a1a1a/666?text=No+Image"
              }
              alt={event.title || "Sự kiện"}
              className="object-cover w-full h-full transition-transform duration-500 group-hover/card:scale-110"
              onError={(e) => {
                console.error(`[EventCard] Image load error for event ${event.id}:`, {
                  src: e.target.src,
                  mainImageUrl: event.mainImageUrl,
                  image: event.image,
                  finalUrl: imageUrl
                });
                setImageError(true);
              }}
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
      <div className="relative overflow-hidden transition-all duration-500 rounded-2xl shadow-xl hover:shadow-2xl hover:shadow-green-500/20 hover:-translate-y-2">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          <img
            src={
              imageError
                ? "https://via.placeholder.com/300x400/1a1a1a/666?text=No+Image"
                : imageUrl || "https://via.placeholder.com/300x400/1a1a1a/666?text=No+Image"
            }
            alt={event.title || "Sự kiện"}
            className="object-cover w-full h-full transition-transform duration-700 transform group-hover:scale-110"
            onError={() => setImageError(true)}
            loading="lazy"
          />
          
          {/* Gradient Overlay - Always visible */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80" />
          
          {/* Enhanced Gradient on Hover */}
          <div className="absolute inset-0 transition-opacity duration-500 opacity-0 bg-gradient-to-t from-green-900/40 via-transparent to-transparent group-hover:opacity-100" />
        </div>

        {/* Info Overlay - Positioned at bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-3">
          {/* Title */}
          <h3 className="text-white text-base font-bold line-clamp-2 leading-tight group-hover:text-green-300 transition-colors duration-300 drop-shadow-lg">
            {event.title}
          </h3>
          
          {/* Date & Location */}
          <div className="space-y-1.5 text-xs text-gray-300">
            {event.startDate && (
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="line-clamp-1 drop-shadow">
                  {new Date(event.startDate).toLocaleDateString('vi-VN', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric' 
                  })}
                </span>
              </div>
            )}
            {event.location && (
              <div className="flex items-center gap-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="line-clamp-1 drop-shadow">{event.location}</span>
              </div>
            )}
          </div>

          {/* Price */}
          {event.price !== undefined && event.price !== null && (
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">
                {event.isFree ? "" : "Giá vé"}
              </span>
              <span className="text-lg font-bold text-green-400 group-hover:text-green-300 transition-colors duration-300 drop-shadow-lg">
                {event.isFree
                  ? "Miễn phí"
                  : typeof event.price === "number"
                  ? `${event.price.toLocaleString()}₫`
                  : event.price}
              </span>
            </div>
          )}
        </div>

        {/* Hover Border Effect */}
        <div className="absolute inset-0 transition-opacity duration-500 opacity-0 rounded-2xl ring-2 ring-green-500/50 group-hover:opacity-100" />
      </div>
    </div>
  );
});

EventCard.displayName = "EventCard";
export default EventCard;
