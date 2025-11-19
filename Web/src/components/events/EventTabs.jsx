import React, { useState } from "react";
import {
  Info,
  Ticket,
  ChevronDown,
  ChevronRight,
  Star,
  CheckCircle2,
} from "lucide-react";
import RippleButton from "../common/RippleButton";
import { isAuthenticated } from "../../services/authService";

function EventTabs({ event, onBuyTicket }) {
  const [activeTab, setActiveTab] = useState("about");
  const [expandedTickets, setExpandedTickets] = useState({});

  const toggleTicketCategory = (categoryId) => {
    setExpandedTickets((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  return (
    <div className="py-12 bg-gray-900/40 backdrop-blur-md border-y border-gray-700/30">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Tab Navigation */}
        <div className="flex gap-6 mb-8 border-b border-gray-700/40">
          <button
            onClick={() => setActiveTab("about")}
            className={`pb-4 px-2 text-sm font-semibold transition-all relative ${
              activeTab === "about"
                ? "text-green-500"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Giới thiệu</span>
            </div>
            {activeTab === "about" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-600 to-green-500 rounded-full"></div>
            )}
          </button>
          <button
            onClick={() => setActiveTab("tickets")}
            className={`pb-4 px-2 text-sm font-semibold transition-all relative ${
              activeTab === "tickets"
                ? "text-green-500"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4" />
              <span>Thông tin vé</span>
            </div>
            {activeTab === "tickets" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-600 to-green-500 rounded-full"></div>
            )}
          </button>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === "about" && (
            <div className="space-y-6">
              {/* Description */}
              <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 rounded-lg bg-green-500/15">
                    <Info className="w-5 h-5 text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Về sự kiện</h3>
                </div>
                <p className="text-base leading-relaxed text-gray-300">
                  {event.description}
                </p>
              </div>

              {/* Event Images Gallery */}
              <div className="p-6 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl">
                <h3 className="mb-4 text-lg font-bold text-white">
                  Hình ảnh sự kiện
                </h3>
                
                {/* Main Image */}
                <div className="overflow-hidden rounded-lg mb-4">
                  <img
                    src={event.image || event.mainImageUrl || "/placeholder-event.jpg"}
                    alt={event.title}
                    className="object-cover w-full h-auto"
                    onError={(e) => {
                      console.error("[EventTabs] Image load error:", e.target.src);
                      e.target.src = "/placeholder-event.jpg";
                    }}
                  />
                </div>

                {/* Additional Images Gallery */}
                {event.images && event.images.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {event.images.map((img, index) => {
                      // Helper to get full image URL
                      const getImageUrl = (imagePath) => {
                        if (!imagePath) return "/placeholder-event.jpg";
                        if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
                          return imagePath;
                        }
                        return imagePath;
                      };

                      return (
                        <div key={img.id || index} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-800/40 hover:border-green-500/40 transition-all duration-300">
                          <img
                            src={getImageUrl(img.imageUrl || img.url)}
                            alt={`${event.title} - Ảnh ${index + 1}`}
                            className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110"
                            onError={(e) => {
                              e.target.src = "/placeholder-event.jpg";
                            }}
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300"></div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "tickets" && (
            <div className="space-y-4">
              {event.ticketCategories &&
                event.ticketCategories.map((category) => (
                  <div
                    key={category.id}
                    className="overflow-hidden transition-all duration-300 border shadow-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl hover:border-green-500/40 hover:shadow-green-500/10"
                  >
                    {/* Ticket Header */}
                    <div
                      className="p-5 transition-colors cursor-pointer hover:bg-gray-800/60"
                      onClick={() => toggleTicketCategory(category.id)}
                    >
                      <div className="flex items-center gap-4">
                        {/* Toggle Icon */}
                        <div className="flex-shrink-0">
                          {expandedTickets[category.id] ? (
                            <ChevronDown className="w-5 h-5 text-green-500" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                          )}
                        </div>

                        {/* Ticket Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-bold text-white">
                              {category.name}
                            </h3>
                            {category.available && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Còn vé
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-400">
                            {category.description}
                          </p>
                        </div>

                        {/* Price */}
                        <div className="flex-shrink-0 text-right">
                          <p className="text-2xl font-bold text-green-500">
                            {category.price.toLocaleString()}₫
                          </p>
                          <p className="mt-1 text-xs text-gray-500">/ vé</p>
                        </div>
                      </div>
                    </div>

                    {/* Ticket Details - Expanded */}
                    {expandedTickets[category.id] && (
                      <div className="border-t border-gray-700/40 bg-gray-950/60 backdrop-blur-sm">
                        <div className="p-5 space-y-5">
                          {/* Benefits */}
                          <div>
                            <h4 className="flex items-center gap-2 mb-3 text-sm font-semibold text-white">
                              <Star className="w-4 h-4 text-green-500" />
                              Quyền lợi
                            </h4>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {category.benefits.map((benefit, index) => (
                                <div
                                  key={index}
                                  className="flex items-start gap-2.5 text-sm text-gray-300"
                                >
                                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                                  <span>{benefit}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Select Button */}
                          <RippleButton
                            onClick={() => {
                              // Kiểm tra đăng nhập trước khi chọn vé
                              if (!isAuthenticated()) {
                                // Lưu URL hiện tại để redirect sau khi đăng nhập
                                sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
                                // Dispatch event để mở modal đăng nhập
                                window.dispatchEvent(new Event('showLoginModal'));
                                return;
                              }
                              onBuyTicket();
                            }}
                            className="inline-flex items-center justify-center w-full gap-2 px-8 py-3 font-bold text-white transition-all duration-300 shadow-lg sm:w-auto bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30 hover:shadow-green-500/50"
                          >
                            <Ticket className="w-5 h-5" />
                            Chọn vé này
                          </RippleButton>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default EventTabs;
