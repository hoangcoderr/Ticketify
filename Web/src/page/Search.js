// src/page/Search.js
import React, { useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/search/Search.css';
import FiltersModal from '../components/search/FiltersModal';
import DatePopover from '../components/search/DatePopover';
import RippleButton from '../components/common/RippleButton';

function useQuery(){ const { search } = useLocation(); return useMemo(()=>new URLSearchParams(search), [search]); }

function Search() {
  const q = useQuery();
  const category = q.get('category') || 'tat-ca';

  const [openDate, setOpenDate] = useState(false);
  const [openFilters, setOpenFilters] = useState(false);
  const btnRef = useRef(null);

  const [selectionRange, setSelectionRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
    key: 'selection',
  });

  return (
    <div className="search-page">
      <div className="search-header">
        <h2>Kết quả tìm kiếm:</h2>
        <div className="search-actions">
          <RippleButton
            ref={btnRef}
            className="chip ghost ripple-subtle"
            onClick={() => setOpenDate(true)}
          >
            <span className="icon">📅</span> Tất cả các ngày ▾
          </RippleButton>
          <RippleButton className="chip primary" onClick={() => setOpenFilters(true)}>
            <span className="icon">🧰</span> Bộ lọc ▾
          </RippleButton>
        </div>
      </div>

      <div className="search-subtitle">Danh mục: {category.replace('-', ' ')}</div>
      <div className="results-placeholder">Nội dung sự kiện (mock)…</div>

      <DatePopover
        open={openDate}
        onClose={() => setOpenDate(false)}
        anchorRect={btnRef.current ? btnRef.current.getBoundingClientRect() : null}
        ranges={[selectionRange]}
        onChange={({ selection }) => setSelectionRange(selection)}
      />

      <FiltersModal
        open={openFilters}
        onClose={() => setOpenFilters(false)}
        initialCategory={category}
      />
    </div>
  );
}
export default Search;