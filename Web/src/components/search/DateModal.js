// src/components/search/DateModal.js
import React, { useMemo, useState, useEffect, useRef } from 'react';
import '../../styles/search/DateModal.css';

function startOfMonth(d){ return new Date(d.getFullYear(), d.getMonth(), 1); }
function endOfMonth(d){ return new Date(d.getFullYear(), d.getMonth()+1, 0); }
function addMonths(d, n){ return new Date(d.getFullYear(), d.getMonth()+n, 1); }

function monthMatrix(baseMonth){
  const first = startOfMonth(baseMonth);
  const last = endOfMonth(baseMonth);
  const startWeekDay = (first.getDay()+6)%7;
  const totalDays = last.getDate();
  const cells = [];
  for(let i=0;i<42;i++){
    const dayNum = i - startWeekDay + 1;
    const date = new Date(baseMonth.getFullYear(), baseMonth.getMonth(), dayNum);
    const inMonth = dayNum>=1 && dayNum<=totalDays;
    cells.push({ date, inMonth, dayNum: inMonth ? dayNum : '' });
  }
  return Array.from({length:6},(_,w)=>cells.slice(w*7,(w+1)*7));
}

function MonthView({ monthDate, onPrev, onNext }) {
  const mm = useMemo(()=>monthMatrix(monthDate),[monthDate]);
  const monthLabel = monthDate.toLocaleString('vi-VN',{ month:'long', year:'numeric' });

  return (
    <div className="month-col">
      <div className="month-header">
        {onPrev && <button className="nav-arrow">‹</button>}
        <div className="month-title">{monthLabel}</div>
        {onNext && <button className="nav-arrow">›</button>}
      </div>

      <div className="week-header">
        <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
      </div>

      {mm.map((row, i)=>(
        <div key={i} className="cal-row">
          {row.map((cell, j)=>(
            <div key={j} className={`cal-cell ${cell.inMonth ? '' : 'muted'}`}>
              {cell.dayNum}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function DateModal({ open, onClose, anchorRect }) {
  const [baseMonth, setBaseMonth] = useState(()=>startOfMonth(new Date()));
  const sheetRef = useRef(null);

  useEffect(()=>{ if(open){ setBaseMonth(startOfMonth(new Date())); } },[open]);

  useEffect(()=>{
    if (!open || !anchorRect || !sheetRef.current) return;
    const el = sheetRef.current;
    const gap = 8;
    const left = Math.min(
      anchorRect.left,
      window.innerWidth - el.offsetWidth - 8
    );
    const top = anchorRect.bottom + gap;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }, [open, anchorRect]);

  if (!open) return null;

  const prev = () => setBaseMonth(m => addMonths(m,-1));
  const next = () => setBaseMonth(m => addMonths(m, 1));

  return (
    <div className="popover-overlay" onClick={onClose}>
      <div
        ref={sheetRef}
        className="popover-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-sheet-header chips-row">
          <button className="chip active">Tất cả các ngày</button>
          <button className="chip" onClick={()=>setBaseMonth(startOfMonth(new Date()))}>Hôm nay</button>
          <button className="chip" onClick={()=>setBaseMonth(startOfMonth(new Date(Date.now()+86400000)))}>Ngày mai</button>
          <button className="chip">Cuối tuần này</button>
          <button className="chip">Tháng này</button>
        </div>

        <div className="calendar two-cols">
          <MonthView monthDate={baseMonth} />
          <MonthView monthDate={addMonths(baseMonth,1)} />
        </div>

        <div className="modal-sheet-footer">
          <button className="btn ghost" onClick={()=>setBaseMonth(startOfMonth(new Date()))}>
            Thiết lập lại
          </button>
          <button className="btn primary" onClick={onClose}>
            Áp dụng
          </button>
        </div>

        <div className="popover-arrow" />
      </div>
    </div>
  );
}
export default DateModal;