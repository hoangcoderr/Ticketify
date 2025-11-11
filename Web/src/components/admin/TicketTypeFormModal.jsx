import React, { useState, useEffect } from "react";
import { X, Loader2, Ticket, Plus, Minus } from "lucide-react";

const TicketTypeFormModal = ({ isOpen, onClose, onSave, ticketType, onAdjustQuantity }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
    sessionId: "",
    isActive: true,
  });
  const [quantityAdjustment, setQuantityAdjustment] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (ticketType) {
      setFormData({
        name: ticketType.name || "",
        description: ticketType.description || "",
        price: ticketType.price || "",
        quantity: ticketType.quantity || "",
        sessionId: ticketType.sessionId || "",
        isActive: ticketType.isActive !== false,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        price: "",
        quantity: "",
        sessionId: "",
        isActive: true,
      });
    }
    setQuantityAdjustment(0);
    setErrors({});
  }, [ticketType, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Tên loại vé là bắt buộc";
    }
    if (!formData.price || isNaN(parseFloat(formData.price))) {
      newErrors.price = "Giá vé phải là số hợp lệ";
    }
    if (!formData.quantity || isNaN(parseInt(formData.quantity))) {
      newErrors.quantity = "Số lượng phải là số hợp lệ";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await onSave({
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity),
      });
      onClose();
    } catch (error) {
      console.error("Error saving ticket type:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustQuantity = async () => {
    if (!quantityAdjustment || quantityAdjustment === 0) {
      alert("Vui lòng nhập số lượng điều chỉnh!");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn ${quantityAdjustment > 0 ? "tăng" : "giảm"} số lượng ${Math.abs(quantityAdjustment)}?`)) {
      return;
    }

    try {
      setLoading(true);
      const ticketTypeId = ticketType.ticketTypeId || ticketType.id;
      await onAdjustQuantity(ticketTypeId, quantityAdjustment);
      setQuantityAdjustment(0);
    } catch (error) {
      console.error("Error adjusting quantity:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-800 rounded-xl border border-white/10 w-full max-w-2xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 bg-gray-800">
          <h2 className="text-xl font-bold text-white">
            {ticketType ? "Chỉnh sửa loại vé" : "Tạo loại vé mới"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Tên loại vé <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.name ? "border-red-500" : "border-white/10"
              }`}
              placeholder="Nhập tên loại vé"
              disabled={loading}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-400">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Mô tả
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              placeholder="Nhập mô tả loại vé"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Session ID (Tùy chọn)
            </label>
            <input
              type="text"
              name="sessionId"
              value={formData.sessionId}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Nhập session ID (nếu có)"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Giá vé (VND) <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="1000"
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.price ? "border-red-500" : "border-white/10"
              }`}
              placeholder="Nhập giá vé"
              disabled={loading}
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-400">{errors.price}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Số lượng <span className="text-red-400">*</span>
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="0"
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.quantity ? "border-red-500" : "border-white/10"
              }`}
              placeholder="Nhập số lượng"
              disabled={loading || !!ticketType}
            />
            {errors.quantity && (
              <p className="mt-1 text-sm text-red-400">{errors.quantity}</p>
            )}
            {ticketType && (
              <p className="mt-1 text-sm text-gray-400">
                Số lượng hiện tại: {ticketType.quantity || 0}
              </p>
            )}
          </div>

          {ticketType && (
            <div className="bg-gray-900/50 border border-white/10 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Điều chỉnh số lượng
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantityAdjustment((prev) => Math.max(prev - 1, -999))}
                  className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  disabled={loading}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  value={quantityAdjustment}
                  onChange={(e) => setQuantityAdjustment(parseInt(e.target.value) || 0)}
                  className="flex-1 px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white text-center"
                  placeholder="0"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setQuantityAdjustment((prev) => prev + 1)}
                  className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  disabled={loading}
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleAdjustQuantity}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                  disabled={loading || quantityAdjustment === 0}
                >
                  Áp dụng
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Nhập số dương để tăng, số âm để giảm số lượng
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="isActive"
              id="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className="w-4 h-4 rounded bg-gray-900 border-white/10 text-green-500 focus:ring-green-500 focus:ring-2"
              disabled={loading}
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-300">
              Kích hoạt
            </label>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors font-medium"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg transition-all font-medium flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang lưu...
                </>
              ) : (
                ticketType ? "Cập nhật" : "Tạo mới"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketTypeFormModal;


