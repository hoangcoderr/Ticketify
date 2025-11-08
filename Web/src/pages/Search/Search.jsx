import React, { useMemo, useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  Filter,
  Search as SearchIcon,
  MapPin,
  X,
} from "lucide-react";
import FiltersModal from "../../components/modals/search/FiltersModal";
import DatePopover from "../../components/modals/search/DatePopover";
import RippleButton from "../../components/common/RippleButton";
import EventCard from "../../components/cards/event-card/EventCard";
import { SEARCH_EVENTS, CATEGORIES } from "../../mock/mockData";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function Search() {
  const q = useQuery();
  const navigate = useNavigate();
  const initialCategory = q.get("category") || "tat-ca";
  const searchQuery = q.get("q") || "";

  const [openDate, setOpenDate] = useState(false);
  const [openFilters, setOpenFilters] = useState(false);
  const btnRef = useRef(null);

  const [filters, setFilters] = useState({
    category: initialCategory,
    location: "all",
    freeOnly: false,
  });

  const [searchInput, setSearchInput] = useState(searchQuery);
  const [dateFilterEnabled, setDateFilterEnabled] = useState(false); // Track if date filter is active
  const [selectionRange, setSelectionRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: "selection",
  });

  // Update filters when URL changes (e.g., navigation from header links)
  useEffect(() => {
    const categoryFromUrl = q.get("category");
    if (categoryFromUrl && categoryFromUrl !== filters.category) {
      setFilters((prev) => ({ ...prev, category: categoryFromUrl }));
    }
  }, [q]);

  // Helper function to parse date string (dd/mm/yyyy) to Date object
  const parseEventDate = (dateString) => {
    const [day, month, year] = dateString.split("/");
    return new Date(year, month - 1, day);
  };

  // Filter events based on current filters
  const filteredEvents = useMemo(() => {
    return SEARCH_EVENTS.filter((event) => {
      // Category filter
      if (
        filters.category !== "tat-ca" &&
        event.category !== filters.category
      ) {
        return false;
      }

      // Location filter
      if (
        filters.location !== "all" &&
        event.locationCode !== filters.location
      ) {
        return false;
      }

      // Free only filter
      if (filters.freeOnly && !event.isFree) {
        return false;
      }

      // Search query filter
      if (
        searchInput &&
        !event.title.toLowerCase().includes(searchInput.toLowerCase())
      ) {
        return false;
      }

      // Date range filter - only apply if enabled
      if (dateFilterEnabled) {
        const eventDate = parseEventDate(event.date);
        const startDate = new Date(selectionRange.startDate);
        const endDate = new Date(selectionRange.endDate);

        // Reset time to compare only dates
        eventDate.setHours(0, 0, 0, 0);
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        if (eventDate < startDate || eventDate > endDate) {
          return false;
        }
      }

      return true;
    });
  }, [filters, searchInput, selectionRange, dateFilterEnabled]);

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  const handleEventClick = (event) => {
    navigate(`/event/${event.id}`);
  };

  const handleCategoryClick = (categoryId) => {
    setFilters((prev) => ({ ...prev, category: categoryId }));
    // Update URL to reflect the selected category
    const newSearchParams = new URLSearchParams(q);
    if (categoryId === "tat-ca") {
      newSearchParams.delete("category");
    } else {
      newSearchParams.set("category", categoryId);
    }
    navigate(`/search?${newSearchParams.toString()}`, { replace: true });
  };

  const currentCategory = CATEGORIES.find((cat) => cat.id === filters.category);

  return (
    <>
      {/* Background */}
      <div className="fixed inset-0 z-[-1] bg-black">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black" />

        {/* Decorative Background Elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-purple-600/5 blur-3xl" />
          <div className="absolute rounded-full -bottom-40 -left-40 w-96 h-96 bg-blue-600/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-purple-600/5 via-transparent to-blue-600/5 rounded-full blur-3xl" />
        </div>
      </div>

      <div className="relative z-10 min-h-screen pt-20">
        {/* Header Section */}
        <div className="border-b bg-black/60 border-gray-800/30 backdrop-blur-md">
          <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
            {/* Search Bar */}
            <div className="mb-6">
              <div className="relative">
                <SearchIcon className="absolute w-5 h-5 text-gray-400 -translate-y-1/2 left-4 top-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm sự kiện..."
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-950/70 backdrop-blur-sm border border-gray-700/50 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Title & Filter Actions */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="mb-2 text-2xl font-bold text-white sm:text-3xl">
                  Kết quả tìm kiếm
                </h1>
                <p className="text-sm text-gray-400">
                  Tìm thấy {filteredEvents.length} sự kiện
                  {currentCategory && currentCategory.id !== "tat-ca" && (
                    <span> - {currentCategory.name}</span>
                  )}
                </p>
              </div>

              <div className="flex gap-3">
                <RippleButton
                  ref={btnRef}
                  onClick={() => setOpenDate(true)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all ${
                    dateFilterEnabled
                      ? "bg-green-500/20 border-green-500/50 text-green-400 shadow-lg shadow-green-500/20 backdrop-blur-sm"
                      : "bg-gray-950/60 backdrop-blur-sm hover:bg-gray-900/60 text-gray-300 border-gray-700/50"
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {dateFilterEnabled ? "Đã chọn" : "Ngày"}
                  </span>
                </RippleButton>
                <RippleButton
                  onClick={() => setOpenFilters(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white rounded-xl shadow-lg shadow-green-500/30 transition-all"
                >
                  <Filter className="w-4 h-4" />
                  <span>Bộ lọc</span>
                </RippleButton>
              </div>
            </div>

            {/* Category Chips */}
            <div className="flex gap-3 pb-2 mt-6 overflow-x-auto scrollbar-hide">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    filters.category === cat.id
                      ? "bg-green-500/20 border border-green-500/50 text-green-400 shadow-lg shadow-green-500/10 backdrop-blur-sm"
                      : "bg-gray-950/60 backdrop-blur-sm border border-gray-700/40 text-gray-300 hover:bg-gray-900/60"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Active Filters Display */}
            {(filters.location !== "all" ||
              filters.freeOnly ||
              dateFilterEnabled) && (
              <div className="flex flex-wrap gap-2 mt-4">
                {filters.location !== "all" && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-500/15 border border-green-500/40 rounded-lg text-sm text-green-400 shadow-lg shadow-green-500/10 backdrop-blur-sm">
                    <MapPin className="w-3.5 h-3.5" />
                    {filters.location === "hcm"
                      ? "Hồ Chí Minh"
                      : filters.location === "hn"
                      ? "Hà Nội"
                      : filters.location === "dalat"
                      ? "Đà Lạt"
                      : "Vị trí khác"}
                  </span>
                )}
                {filters.freeOnly && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-500/15 border border-green-500/40 rounded-lg text-sm text-green-400 shadow-lg shadow-green-500/10 backdrop-blur-sm">
                    Miễn phí
                  </span>
                )}
                {dateFilterEnabled && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-500/15 border border-green-500/40 rounded-lg text-sm text-green-400 shadow-lg shadow-green-500/10 backdrop-blur-sm">
                    <Calendar className="w-3.5 h-3.5" />
                    {selectionRange.startDate.toLocaleDateString(
                      "vi-VN"
                    )} - {selectionRange.endDate.toLocaleDateString("vi-VN")}
                    <button
                      onClick={() => {
                        setDateFilterEnabled(false);
                        setSelectionRange({
                          startDate: new Date(),
                          endDate: new Date(),
                          key: "selection",
                        });
                      }}
                      className="ml-1 hover:bg-green-500/20 rounded-full p-0.5 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Results Section */}
        <div className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  variant="grid"
                  onClick={handleEventClick}
                />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-gray-950/60 backdrop-blur-sm">
                <SearchIcon className="w-10 h-10 text-gray-600" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-white">
                Không tìm thấy sự kiện
              </h3>
              <p className="mb-6 text-gray-400">
                Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác
              </p>
              <RippleButton
                onClick={() => {
                  setFilters({
                    category: "tat-ca",
                    location: "all",
                    freeOnly: false,
                  });
                  setSearchInput("");
                  setDateFilterEnabled(false); // Reset date filter
                  setSelectionRange({
                    startDate: new Date(),
                    endDate: new Date(),
                    key: "selection",
                  });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 font-semibold text-white transition-all shadow-lg bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30"
              >
                Xóa bộ lọc
              </RippleButton>
            </div>
          )}
        </div>

        {/* Modals */}
        <DatePopover
          open={openDate}
          onClose={() => setOpenDate(false)}
          anchorRect={
            btnRef.current ? btnRef.current.getBoundingClientRect() : null
          }
          ranges={[selectionRange]}
          onChange={({ selection }) => {
            setSelectionRange(selection);
            // Enable date filter when user selects a different date range
            if (
              selection.startDate.toDateString() !==
              selection.endDate.toDateString()
            ) {
              setDateFilterEnabled(true);
            }
          }}
        />

        <FiltersModal
          open={openFilters}
          onClose={() => setOpenFilters(false)}
          initialCategory={filters.category}
          onApply={handleApplyFilters}
        />
      </div>
    </>
  );
}

export default Search;
