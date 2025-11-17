import React from "react";
import {
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Star,
  Ticket,
  Tag,
} from "lucide-react";
import RippleButton from "../common/RippleButton";
import SessionSelection from "./SessionSelection";

function EventDetailsCard({
                            event,
                            onBuyTicket,
                            selectedSession,
                            onSessionSelect,
                          }) {
  return (
      <div className="space-y-5">
        {/* Header - Title & Category */}
        <div className="p-5 border bg-gray-900/60 backdrop-blur-md border-gray-700/40 rounded-xl shadow-lg">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-green-500/15 border border-green-500/40 rounded-full mb-3">
            <Star className="w-3.5 h-3.5 text-green-500" />
            <span className="text-xs font-medium text-green-400">
            {event.categoryName || event.category || "Sự kiện"}
          </span>
          </div>
          <h1 className="mb-2 text-2xl font-bold leading-tight text-white sm:text-3xl">
            {event.title}
          </h1>
          <p className="text-sm text-gray-400">{event.subtitle}</p>
        </div>

        {/* Session Selection */}
        {event.sessions && event.sessions.length > 0 && (
            <div className="p-4 border rounded-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 shadow-lg">
              <SessionSelection
                  sessions={event.sessions}
                  selectedSession={selectedSession}
                  onSessionSelect={onSessionSelect}
              />
            </div>
        )}

        {/* Info Grid - Location, Organizer */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Location */}
          <div className="p-3 border rounded-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-green-500/15 rounded">
                <MapPin className="w-3.5 h-3.5 text-green-500" />
              </div>
              <span className="text-xs text-gray-400">Địa điểm</span>
            </div>
            <p className="text-sm font-semibold leading-tight text-white">
              {event.venue?.fullAddress || event.venue?.name || event.location || "Chưa có địa điểm"}
            </p>
          </div>

          {/* Organizer */}
          <div className="p-3 border rounded-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-green-500/10 rounded">
                <Users className="w-3.5 h-3.5 text-green-500" />
              </div>
              <span className="text-xs text-gray-400">Tổ chức</span>
            </div>
            <p className="text-sm font-semibold leading-tight text-white">
              {event.organizer?.organizerName || event.organizer || "Chưa có thông tin"}
            </p>
          </div>
        </div>

        {/* Sponsors */}
        {event.sponsors && event.sponsors.length > 0 && (
            <div className="p-4 border rounded-lg bg-gray-900/60 backdrop-blur-md border-gray-700/40 shadow-lg">
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-3.5 h-3.5 text-green-500" />
                <span className="text-xs font-medium text-gray-400">
              Đơn vị tài trợ
            </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {event.sponsors.map((sponsor, index) => (
                    <span
                        key={index}
                        className="px-3 py-1.5 bg-gray-800/70 backdrop-blur-sm rounded-lg text-xs text-gray-300 border border-gray-600/40 shadow"
                    >
                {sponsor}
              </span>
                ))}
              </div>
            </div>
        )}
      </div>
  );
}

export default EventDetailsCard;
