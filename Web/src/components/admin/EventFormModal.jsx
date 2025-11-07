import React, { useState, useEffect } from "react";
import { X, Upload, Image as ImageIcon } from "lucide-react";
import { CATEGORIES, LOCATIONS } from "../../mock/mockData";

const EventFormModal = ({ isOpen, onClose, onSave, event }) => {
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    category: "nhac-song",
    location: "Hồ Chí Minh",
    locationCode: "hcm",
    address: "",
    date: "",
    time: "",
    price: 0,
    image: "",
    organizer: "",
    isFree: false,
    featured: false,
    description: "",
    sponsors: [],
    ticketCategories: [
      {
        id: 1,
        name: "",
        price: 0,
        description: "",
        benefits: [""],
        available: true,
      },
    ],
  });

  const [sponsorInput, setSponsorInput] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (event) {
      setFormData({
        ...event,
        sponsors: event.sponsors || [],
        ticketCategories: event.ticketCategories || [
          {
            id: 1,
            name: "",
            price: 0,
            description: "",
            benefits: [""],
            available: true,
          },
        ],
      });
      setSponsorInput((event.sponsors || []).join(", "));
    } else {
      // Reset form for new event
      setFormData({
        title: "",
        subtitle: "",
        category: "nhac-song",
        location: "Hồ Chí Minh",
        locationCode: "hcm",
        address: "",
        date: "",
        time: "",
        price: 0,
        image: "",
        organizer: "",
        isFree: false,
        featured: false,
        description: "",
        sponsors: [],
        ticketCategories: [
          {
            id: 1,
            name: "",
            price: 0,
            description: "",
            benefits: [""],
            available: true,
          },
        ],
      });
      setSponsorInput("");
    }
    setErrors({});
  }, [event, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleLocationChange = (e) => {
    const locationName = e.target.value;
    const locationData = LOCATIONS.find((loc) => loc.name === locationName);
    setFormData({
      ...formData,
      location: locationName,
      locationCode: locationData?.id || "other",
    });
  };

  const handleTicketCategoryChange = (index, field, value) => {
    const updatedCategories = [...formData.ticketCategories];
    updatedCategories[index] = {
      ...updatedCategories[index],
      [field]: value,
    };
    setFormData({
      ...formData,
      ticketCategories: updatedCategories,
    });
  };

  const handleBenefitChange = (categoryIndex, benefitIndex, value) => {
    const updatedCategories = [...formData.ticketCategories];
    updatedCategories[categoryIndex].benefits[benefitIndex] = value;
    setFormData({
      ...formData,
      ticketCategories: updatedCategories,
    });
  };

  const addTicketCategory = () => {
    setFormData({
      ...formData,
      ticketCategories: [
        ...formData.ticketCategories,
        {
          id: formData.ticketCategories.length + 1,
          name: "",
          price: 0,
          description: "",
          benefits: [""],
          available: true,
        },
      ],
    });
  };

  const removeTicketCategory = (index) => {
    const updatedCategories = formData.ticketCategories.filter(
      (_, i) => i !== index
    );
    setFormData({
      ...formData,
      ticketCategories: updatedCategories,
    });
  };

  const addBenefit = (categoryIndex) => {
    const updatedCategories = [...formData.ticketCategories];
    updatedCategories[categoryIndex].benefits.push("");
    setFormData({
      ...formData,
      ticketCategories: updatedCategories,
    });
  };

  const removeBenefit = (categoryIndex, benefitIndex) => {
    const updatedCategories = [...formData.ticketCategories];
    updatedCategories[categoryIndex].benefits = updatedCategories[
      categoryIndex
    ].benefits.filter((_, i) => i !== benefitIndex);
    setFormData({
      ...formData,
      ticketCategories: updatedCategories,
    });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Vui lòng nhập tên sự kiện";
    if (!formData.subtitle.trim())
      newErrors.subtitle = "Vui lòng nhập mô tả ngắn";
    if (!formData.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
    if (!formData.date.trim()) newErrors.date = "Vui lòng chọn ngày";
    if (!formData.time.trim()) newErrors.time = "Vui lòng nhập thời gian";
    if (!formData.image.trim()) newErrors.image = "Vui lòng nhập URL hình ảnh";
    if (!formData.organizer.trim())
      newErrors.organizer = "Vui lòng nhập đơn vị tổ chức";
    if (!formData.description.trim())
      newErrors.description = "Vui lòng nhập mô tả chi tiết";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    // Process sponsors
    const sponsorsArray = sponsorInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);

    const eventData = {
      ...formData,
      sponsors: sponsorsArray,
      price: parseFloat(formData.price) || 0,
    };

    onSave(eventData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-gray-900 border border-white/10 rounded-xl">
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

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Mô tả ngắn <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.subtitle ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="Nhập mô tả ngắn"
                />
                {errors.subtitle && (
                  <p className="mt-1 text-xs text-red-400">{errors.subtitle}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Danh mục
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                >
                  {CATEGORIES.filter((cat) => cat.id !== "tat-ca").map(
                    (cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thành phố
                </label>
                <select
                  name="location"
                  value={formData.location}
                  onChange={handleLocationChange}
                  className="w-full px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white focus:outline-none focus:border-green-500 transition-colors"
                >
                  {LOCATIONS.filter((loc) => loc.id !== "all").map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Địa chỉ chi tiết <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className={`w-full px-4 py-2 bg-gray-800 border ${
                  errors.address ? "border-red-500" : "border-white/10"
                } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                placeholder="Nhập địa chỉ đầy đủ"
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-400">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Ngày <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.date ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="dd/mm/yyyy"
                />
                {errors.date && (
                  <p className="mt-1 text-xs text-red-400">{errors.date}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Thời gian <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.time ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="19:00 - 22:00"
                />
                {errors.time && (
                  <p className="mt-1 text-xs text-red-400">{errors.time}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Giá vé khởi điểm (VNĐ)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  URL hình ảnh <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2 bg-gray-800 border ${
                      errors.image ? "border-red-500" : "border-white/10"
                    } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                    placeholder="https://..."
                  />
                </div>
                {errors.image && (
                  <p className="mt-1 text-xs text-red-400">{errors.image}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Đơn vị tổ chức <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  name="organizer"
                  value={formData.organizer}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 bg-gray-800 border ${
                    errors.organizer ? "border-red-500" : "border-white/10"
                  } rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors`}
                  placeholder="Tên đơn vị tổ chức"
                />
                {errors.organizer && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.organizer}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Mô tả chi tiết <span className="text-red-400">*</span>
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

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nhà tài trợ (cách nhau bởi dấu phẩy)
              </label>
              <input
                type="text"
                value={sponsorInput}
                onChange={(e) => setSponsorInput(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                placeholder="Nike, Adidas, Coca-Cola"
              />
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isFree"
                  checked={formData.isFree}
                  onChange={handleChange}
                  className="w-4 h-4 text-green-500 bg-gray-800 border-white/10 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-300">Sự kiện miễn phí</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="w-4 h-4 text-green-500 bg-gray-800 border-white/10 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-300">Sự kiện nổi bật</span>
              </label>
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
