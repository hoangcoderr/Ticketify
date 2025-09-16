import React, { useEffect, useRef } from 'react';
import { DateRange } from 'react-date-range';
import { vi } from 'date-fns/locale';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import '../../styles/search/DatePopover.css';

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
    const top = spaceBelow < el.offsetHeight + 8
      ? Math.max(8, anchorRect.top - gap - el.offsetHeight)
      : belowTop;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [open, anchorRect]);

  if (!open) return null;

  return (
    <div className="rdp-overlay" onClick={onClose}>
      <div className="rdp-popover" ref={ref} onClick={e => e.stopPropagation()}>
        <DateRange
          ranges={ranges}
          onChange={onChange}
          locale={vi}
          showDateDisplay={false}
          moveRangeOnFirstSelection={false}
          months={2}
          direction="horizontal"
          weekStartsOn={1}      // T2
          showPreview={false}
          rangeColors={['#22c55e']}
        />
        <div className="rdp-actions">
          <button className="btn ghost" onClick={() => onChange({ selection: { startDate: new Date(), endDate: new Date(), key: 'selection' } })}>
            Thiết lập lại
          </button>
          <button className="btn primary" onClick={onClose}>Áp dụng</button>
        </div>
      </div>
    </div>
  );
}

export default DatePopover;