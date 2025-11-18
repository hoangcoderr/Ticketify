import React, { useState, useEffect } from "react";
import { X, Upload, Image as ImageIcon, Loader2 } from "lucide-react";
import { getCategories, getVenues } from "../../services/adminService";

const EventFormModal = ({ isOpen, onClose, onSave, event }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    venueId: "",
    organizerId: "",
    confirmationMessage: "",
    status: "DRAFT",
    featured: false,
  });

  const [mainImageFile, setMainImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingVenues, setLoadingVenues] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch categories and venues when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchCategories();
      fetchVenues();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const cats = await getCategories();
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchVenues = async () => {
    try {
      setLoadingVenues(true);
      const vens = await getVenues();
      setVenues(Array.isArray(vens) ? vens : []);
    } catch (err) {
      console.error("Error fetching venues:", err);
      setVenues([]);
    } finally {
      setLoadingVenues(false);
    }
  };

  useEffect(() => {
    if (event) {
      // Edit mode - populate form with event data
      setFormData({
        title: event.title || "",
        description: event.description || "",
        categoryId: event.categoryId || "",
        venueId: event.venueId || "",
        organizerId: event.organizerId || "",
        confirmationMessage: event.confirmationMessage || "",
        status: event.status || "DRAFT",
        featured: Boolean(event.featured),
      });
      setImagePreview(event.image || null);
    } else {
      // New event mode - reset form
      setFormData({
        title: "",
        description: "",
        categoryId: "",
        venueId: "",
        organizerId: "",
        confirmationMessage: "",
        status: "DRAFT",
        featured: false,
      });
      setMainImageFile(null);
      setImagePreview(null);
    }
    setErrors({});
  }, [event, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors({
          ...errors,
          mainImage: "Vui lòng chọn file ảnh!",
        });
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({
          ...errors,
          mainImage: "Kích thước file không được vượt quá 5MB!",
        });
        return;
      }

      setMainImageFile(file);
      setErrors({
        ...errors,
        mainImage: "",
      });

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Vui lòng nhập tên sự kiện";
    }
    if (!formData.description.trim()) {
      newErrors.description = "Vui lòng nhập mô tả";
    }
    if (!formData.categoryId) {
      newErrors.categoryId = "Vui lòng chọn danh mục";
    }
    if (!formData.venueId) {
      newErrors.venueId = "Vui lòng chọn địa điểm";
    }
    if (!formData.organizerId.trim()) {
      newErrors.organizerId = "Vui lòng nhập ID đơn vị tổ chức";
    }
    if (!formData.confirmationMessage.trim()) {
      newErrors.confirmationMessage = "Vui lòng nhập thông báo xác nhận";
    }
    if (!event && !mainImageFile) {
      // Only require image for new events
      newErrors.mainImage = "Vui lòng chọn ảnh chính";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    // Pass formData and mainImageFile to parent
    onSave(formData, mainImageFile);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-white/10 rounded-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-gray-900">
          <h2 className="text-xl font-bold text-white">
            {event ? "Chỉnh sửa sự kiện" : "Thêm sự kiện mới"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white">
              Thông tin cơ bản
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tên sự kiện <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.title ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="Nhập tên sự kiện"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-400">{errors.title}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Trạng thái <span className="text-red-400">*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                >
                  <option value="DRAFT">Draft (Nháp)</option>
                  <option value="PUBLISHED">Published (Đã xuất bản)</option>
                  <option value="CANCELLED">Cancelled (Đã hủy)</option>
                </select>
              </div>
            </div>

            {/* Featured Toggle */}
            <div className="flex items-center justify-between px-4 py-3 bg-gray-800/40 border border-white/10 rounded-lg">
              <div>
                <p className="text-sm font-semibold text-white">Hiển thị trên trang chủ</p>
                <p className="text-xs text-gray-400">
                  Chỉ các sự kiện đã xuất bản mới được hiển thị trong danh sách nổi bật.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-checked:bg-green-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
              </label>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Mô tả <span className="text-red-400">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-2 bg-gray-800 border ${
                  errors.description ? "border-red-500" : "border-white/10"
                } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none`}
                placeholder="Nhập mô tả chi tiết về sự kiện"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Danh mục <span className="text-red-400">*</span>
                </label>
                {loadingCategories ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-white/10 rounded-lg">
                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                    <span className="text-sm text-gray-400">Đang tải...</span>
                  </div>
                ) : (
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-gray-800 border ${
                      errors.categoryId ? "border-red-500" : "border-white/10"
                    } rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors`}
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((cat) => (
                      <option key={cat.id || cat.categoryId} value={cat.id || cat.categoryId}>
                        {cat.name || cat.categoryName}
                      </option>
                    ))}
                  </select>
                )}
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.categoryId}
                  </p>
                )}
              </div>

              {/* Venue */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Địa điểm <span className="text-red-400">*</span>
                </label>
                {loadingVenues ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-white/10 rounded-lg">
                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                    <span className="text-sm text-gray-400">Đang tải...</span>
                  </div>
                ) : (
                  <select
                    name="venueId"
                    value={formData.venueId}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 bg-gray-800 border ${
                      errors.venueId ? "border-red-500" : "border-white/10"
                    } rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors`}
                  >
                    <option value="">-- Chọn địa điểm --</option>
                    {venues.map((venue) => (
                      <option key={venue.id || venue.venueId} value={venue.id || venue.venueId}>
                        {venue.name || venue.venueName}
                      </option>
                    ))}
                  </select>
                )}
                {errors.venueId && (
                  <p className="mt-1 text-xs text-red-400">{errors.venueId}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Organizer ID */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  ID Đơn vị tổ chức <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="organizerId"
                  value={formData.organizerId}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.organizerId ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="ORGA001"
                />
                {errors.organizerId && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.organizerId}
                  </p>
                )}
              </div>

              {/* Confirmation Message */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thông báo xác nhận <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="confirmationMessage"
                  value={formData.confirmationMessage}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.confirmationMessage
                      ? "border-red-500"
                      : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="Cảm ơn bạn đã đăng ký!"
                />
                {errors.confirmationMessage && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.confirmationMessage}
                  </p>
                )}
              </div>
            </div>

            {/* Main Image Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Ảnh chính {!event && <span className="text-red-400">*</span>}
              </label>
              <div className="space-y-3">
                {/* File Input */}
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="mainImageInput"
                  />
                  <label
                    htmlFor="mainImageInput"
                    className={`flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 border ${
                      errors.mainImage
                        ? "border-red-500"
                        : "border-white/10"
                    } rounded-lg text-white cursor-pointer hover:bg-gray-700 transition-colors`}
                  >
                    <Upload className="w-5 h-5" />
                    <span>
                      {mainImageFile
                        ? mainImageFile.name
                        : "Chọn ảnh chính"}
                    </span>
                  </label>
                </div>
                {errors.mainImage && (
                  <p className="text-xs text-red-400">{errors.mainImage}</p>
                )}

                {/* Image Preview */}
                {imagePreview && (
                  <div className="relative w-full h-48 rounded-lg overflow-hidden border border-white/10">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-6 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-800 text-white font-medium rounded-lg hover:bg-gray-700 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all"
            >
              {event ? "Cập nhật" : "Tạo mới"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;
