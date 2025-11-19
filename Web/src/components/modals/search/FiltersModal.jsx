// src/components/search/FiltersModal.jsx
import React, { useState, useEffect } from "react";
import { X, MapPin, DollarSign, Tag } from "lucide-react";
import RippleButton from "../../common/RippleButton";

function FiltersModal({ open, onClose, initialCategory, onApply }) {
  const [location, setLocation] = useState("all");
  const [freeOnly, setFreeOnly] = useState(false);
  const [category, setCategory] = useState("tat-ca");

  useEffect(() => {
    setCategory(initialCategory || "tat-ca");
  }, [initialCategory, open]);

  const handleApply = () => {
    if (onApply) {
      onApply({ location, freeOnly, category });
    }
    onClose();
  };

  const handleReset = () => {
    setLocation("all");
    setFreeOnly(false);
    setCategory("tat-ca");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-gradient-to-br from-gray-900 via-gray-800 to-black w-full sm:max-w-2xl sm:rounded-2xl rounded-t-3xl border-t sm:border border-gray-700/50 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b bg-gray-900/95 backdrop-blur-sm border-gray-700/50">
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Tag className="w-5 h-5 text-green-500" />
            Bộ lọc tìm kiếm
          </h2>
          <button
            onClick={onClose}
            className="p-2 transition-colors rounded-lg hover:bg-gray-700/50"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Location */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-semibold text-white">Vị trí</h3>
            </div>
            <div className="space-y-2">
              {[
                ["all", "Toàn quốc"],
                ["hcm", "Thành phố Hồ Chí Minh"],
                ["hn", "Hà Nội"],
                ["danang", "Đà Nẵng"],
                ["nhatrang", "Nha Trang"],
                ["dalat", "Đà Lạt"],
                ["other", "Vị trí khác"],
              ].map(([val, label]) => (
                <label
                  key={val}
                  className="flex items-center gap-3 p-3 transition-all border rounded-lg cursor-pointer bg-gray-800/40 hover:bg-gray-700/50 border-gray-700/50"
                >
                  <input
                    type="radio"
                    name="loc"
                    checked={location === val}
                    onChange={() => setLocation(val)}
                    className="w-4 h-4 text-green-500 border-gray-600 focus:ring-green-500 focus:ring-offset-gray-900"
                  />
                  <span className="text-sm text-gray-300">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-semibold text-white">Giá tiền</h3>
            </div>
            <label className="flex items-center justify-between p-4 transition-all border rounded-lg cursor-pointer bg-gray-800/40 hover:bg-gray-700/50 border-gray-700/50">
              <span className="text-sm text-gray-300">
                Chỉ hiển thị sự kiện miễn phí
              </span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={freeOnly}
                  onChange={() => setFreeOnly((v) => !v)}
                  className="sr-only peer"
                />
                <div className="h-6 transition-colors bg-gray-700 rounded-full w-11 peer peer-checked:bg-green-500"></div>
                <div className="absolute w-4 h-4 transition-transform bg-white rounded-full left-1 top-1 peer-checked:translate-x-5"></div>
              </div>
            </label>
          </div>

          {/* Category */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-semibold text-white">Thể loại</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["tat-ca", "Tất cả"],
                ["nhac-song", "Nhạc sống"],
                ["san-khau", "Sân khấu"],
                ["the-thao", "Thể thao"],
                ["khac", "Khác"],
              ].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setCategory(val)}
                  className={`p-3 rounded-lg border transition-all font-medium text-sm ${
                    category === val
                      ? "bg-green-500/20 border-green-500 text-green-400"
                      : "bg-gray-800/40 border-gray-700/50 text-gray-300 hover:bg-gray-700/50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex gap-3 px-6 py-4 border-t bg-gray-900/95 backdrop-blur-sm border-gray-700/50">
          <button
            onClick={handleReset}
            className="flex-1 px-4 py-3 font-semibold text-gray-300 transition-all border border-gray-700 bg-gray-800/50 hover:bg-gray-700/50 rounded-xl"
          >
            Thiết lập lại
          </button>
          <RippleButton
            onClick={handleApply}
            className="flex-1 px-4 py-3 font-bold text-white transition-all shadow-lg bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 rounded-xl shadow-green-500/30"
          >
            Áp dụng
          </RippleButton>
        </div>
      </div>
    </div>
  );
}

export default FiltersModal;
