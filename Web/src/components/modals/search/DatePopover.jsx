import React, { useEffect, useRef } from "react";
import { DateRange } from "react-date-range";
import { vi } from "date-fns/locale";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import RippleButton from "../../common/RippleButton";

function DatePopover({ open, onClose, anchorRect, ranges, onChange }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open || !anchorRect || !ref.current) return;
    const el = ref.current;
    const gap = 8;
    const left = Math.min(
      Math.max(8, anchorRect.left),
      window.innerWidth - el.offsetWidth - 8
    );
    const belowTop = anchorRect.bottom + gap;
    const spaceBelow = window.innerHeight - belowTop;
    const top =
      spaceBelow < el.offsetHeight + 8
        ? Math.max(8, anchorRect.top - gap - el.offsetHeight)
        : belowTop;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [open, anchorRect]);

  if (!open) return null;

  return (
    <div
      className="fixed top-1/2 left-1/2 translate-x-[-90%] translate-y-[-80%] inset-0 z-50"
      onClick={onClose}
    >
      <div
        ref={ref}
        className="absolute overflow-hidden border shadow-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-black rounded-2xl border-gray-700/50"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "calc(100vw - 16px)" }}
      >
        <div className="p-4">
          <DateRange
            ranges={ranges}
            onChange={onChange}
            locale={vi}
            showDateDisplay={false}
            moveRangeOnFirstSelection={false}
            months={window.innerWidth >= 768 ? 2 : 1}
            direction="horizontal"
            weekStartsOn={1}
            showPreview={false}
            rangeColors={["#22c55e"]}
            className="border-none"
          />
        </div>
        <div className="flex gap-3 p-4 border-t border-gray-700/50 bg-gray-900/50">
          <button
            onClick={() =>
              onChange({
                selection: {
                  startDate: new Date(),
                  endDate: new Date(),
                  key: "selection",
                },
              })
            }
            className="flex-1 px-4 py-2.5 bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 font-semibold rounded-xl border border-gray-700 transition-all text-sm"
          >
            Thiết lập lại
          </button>
          <RippleButton
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 transition-all text-sm"
          >
            Áp dụng
          </RippleButton>
        </div>
      </div>

      {/* Custom styles for react-date-range */}
      <style jsx>{`
        :global(.rdrCalendarWrapper) {
          background: transparent !important;
          color: white !important;
        }
        :global(.rdrMonth) {
          background: transparent !important;
        }
        :global(.rdrMonthAndYearWrapper) {
          background: rgba(31, 41, 55, 0.4) !important;
          padding: 0.5rem;
          border-radius: 0.75rem;
        }
        :global(.rdrMonthPicker select, .rdrYearPicker select) {
          background: rgba(55, 65, 81, 0.5) !important;
          color: white !important;
          border: 1px solid rgba(75, 85, 99, 0.5) !important;
          padding: 0.25rem 0.5rem;
          border-radius: 0.5rem;
        }
        :global(.rdrWeekDay) {
          color: rgb(156, 163, 175) !important;
        }
        :global(.rdrDay) {
          color: rgb(209, 213, 219) !important;
        }
        :global(.rdrDayPassive .rdrDayNumber span) {
          color: rgb(75, 85, 99) !important;
        }
        :global(.rdrDayToday .rdrDayNumber span:after) {
          background: rgb(34, 197, 94) !important;
        }
        :global(.rdrDayDisabled) {
          background: transparent !important;
        }
      `}</style>
    </div>
  );
}

export default DatePopover;
