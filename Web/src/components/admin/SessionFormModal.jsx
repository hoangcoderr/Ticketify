import React, { useState, useEffect } from "react";
import { X, Loader2, Clock } from "lucide-react";

const SessionFormModal = ({ isOpen, onClose, onSave, session, eventId }) => {
  const [formData, setFormData] = useState({
    sessionName: "",
    startDatetime: "",
    endDatetime: "",
    saleStartDatetime: "",
    saleEndDatetime: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) {
      // Edit mode - populate form with session data
      setFormData({
        sessionName: session.sessionName || "",
        startDatetime: session.startDatetime ? new Date(session.startDatetime).toISOString().slice(0, 16) : "",
        endDatetime: session.endDatetime ? new Date(session.endDatetime).toISOString().slice(0, 16) : "",
        saleStartDatetime: session.saleStartDatetime ? new Date(session.saleStartDatetime).toISOString().slice(0, 16) : "",
        saleEndDatetime: session.saleEndDatetime ? new Date(session.saleEndDatetime).toISOString().slice(0, 16) : "",
      });
    } else {
      // New session mode - reset form
      setFormData({
        sessionName: "",
        startDatetime: "",
        endDatetime: "",
        saleStartDatetime: "",
        saleEndDatetime: "",
      });
    }
    setErrors({});
  }, [session, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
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
    if (!formData.sessionName.trim()) {
      newErrors.sessionName = "Tên buổi diễn là bắt buộc";
    }
    if (!formData.startDatetime) {
      newErrors.startDatetime = "Thời gian bắt đầu là bắt buộc";
    }
    if (!formData.endDatetime) {
      newErrors.endDatetime = "Thời gian kết thúc là bắt buộc";
    }
    if (formData.startDatetime && formData.endDatetime) {
      if (new Date(formData.startDatetime) >= new Date(formData.endDatetime)) {
        newErrors.endDatetime = "Thời gian kết thúc phải sau thời gian bắt đầu";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const sessionData = {
        sessionName: formData.sessionName,
        startDatetime: formData.startDatetime ? new Date(formData.startDatetime).toISOString() : null,
        endDatetime: formData.endDatetime ? new Date(formData.endDatetime).toISOString() : null,
        saleStartDatetime: formData.saleStartDatetime ? new Date(formData.saleStartDatetime).toISOString() : null,
        saleEndDatetime: formData.saleEndDatetime ? new Date(formData.saleEndDatetime).toISOString() : null,
      };
      await onSave(sessionData);
      onClose();
    } catch (error) {
      console.error("Error saving session:", error);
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
            {session ? "Chỉnh sửa buổi diễn" : "Tạo buổi diễn mới"}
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
              Tên buổi diễn <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="sessionName"
              value={formData.sessionName}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.sessionName ? "border-red-500" : "border-white/10"
              }`}
              placeholder="Nhập tên buổi diễn"
              disabled={loading}
            />
            {errors.sessionName && (
              <p className="mt-1 text-sm text-red-400">{errors.sessionName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Thời gian bắt đầu <span className="text-red-400">*</span>
            </label>
            <input
              type="datetime-local"
              name="startDatetime"
              value={formData.startDatetime}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.startDatetime ? "border-red-500" : "border-white/10"
              }`}
              disabled={loading}
            />
            {errors.startDatetime && (
              <p className="mt-1 text-sm text-red-400">{errors.startDatetime}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Thời gian kết thúc <span className="text-red-400">*</span>
            </label>
            <input
              type="datetime-local"
              name="endDatetime"
              value={formData.endDatetime}
              onChange={handleChange}
              className={`w-full px-4 py-2 bg-gray-900/50 border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                errors.endDatetime ? "border-red-500" : "border-white/10"
              }`}
              disabled={loading}
            />
            {errors.endDatetime && (
              <p className="mt-1 text-sm text-red-400">{errors.endDatetime}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Thời gian bắt đầu bán vé
            </label>
            <input
              type="datetime-local"
              name="saleStartDatetime"
              value={formData.saleStartDatetime}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Thời gian kết thúc bán vé
            </label>
            <input
              type="datetime-local"
              name="saleEndDatetime"
              value={formData.saleEndDatetime}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-gray-900/50 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={loading}
            />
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
                session ? "Cập nhật" : "Tạo mới"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SessionFormModal;


