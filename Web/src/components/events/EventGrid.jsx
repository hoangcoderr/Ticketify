import React from "react";
import { ChevronRight } from "lucide-react";
import RippleButton from "../common/RippleButton";
import EventCard from "../cards/event-card/EventCard";

function EventGrid({
  title,
  events,
  onEventClick,
  showViewAll = false,
  onViewAllClick,
}) {
  return (
    <div className="py-12 bg-gray-950/60 backdrop-blur-sm">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        {title && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {showViewAll && (
              <RippleButton
                onClick={onViewAllClick}
                className="flex items-center gap-1 text-sm font-semibold text-green-500 hover:text-green-400"
              >
                Xem tất cả
                <ChevronRight className="w-4 h-4" />
              </RippleButton>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              variant="grid"
              onClick={onEventClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default EventGrid;
