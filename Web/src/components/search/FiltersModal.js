// src/components/search/FiltersModal.js
import React, { useState, useEffect } from 'react';
import '../../styles/search/FiltersModal.css'

function FiltersModal({ open, onClose, initialCategory }) {
  const [location, setLocation] = useState('all');
  const [freeOnly, setFreeOnly] = useState(false);
  const [category, setCategory] = useState('tat-ca');

  useEffect(() => {
    setCategory(initialCategory || 'tat-ca');
  }, [initialCategory, open]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="drawer" onClick={e => e.stopPropagation()}>
        <div className="drawer-body">
          <div className="group">
            <div className="group-title">Vị trí</div>
            {[
              ['all', 'Toàn quốc'],
              ['hcm', 'Hồ Chí Minh'],
              ['hn', 'Hà Nội'],
              ['dalat', 'Đà Lạt'],
              ['other', 'Vị trí khác'],
            ].map(([val, label]) => (
              <label key={val} className="radio">
                <input
                  type="radio"
                  name="loc"
                  checked={location === val}
                  onChange={() => setLocation(val)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <div className="group">
            <div className="group-title">Giá tiền</div>
            <label className="switch">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={() => setFreeOnly(v => !v)}
              />
              <span>Miễn phí</span>
            </label>
          </div>

          <div className="group">
            <div className="group-title">Thể loại</div>
            <div className="chips">
              {[
                ['nhac-song', 'Nhạc sống'],
                ['san-khau', 'Sân khấu & Nghệ thuật'],
                ['the-thao', 'Thể Thao'],
                ['khac', 'Khác'],
              ].map(([val, label]) => (
                <button
                  key={val}
                  className={`chip ${category === val ? 'active' : ''}`}
                  onClick={() => setCategory(val)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="drawer-footer">
          <button
            className="btn ghost"
            onClick={() => { setLocation('all'); setFreeOnly(false); setCategory('tat-ca'); }}
          >
            Thiết lập lại
          </button>
          <button className="btn primary" onClick={onClose}>
            Áp dụng
          </button>
        </div>
      </div>
    </div>
  );
}
export default FiltersModal;