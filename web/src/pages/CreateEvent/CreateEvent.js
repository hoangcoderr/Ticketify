import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AuroraBackground from '../../components/common/AuroraBackground';
import KineticText from '../../components/common/KineticText';
import RippleButton from '../../components/common/RippleButton';
import './CreateEvent.css';

function CreateEvent() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  
  // Form data state
  const [formData, setFormData] = useState({
    // Step 1: Thông tin sự kiện
    eventType: 'offline', // offline or online
    locationName: '',
    province: '',
    district: '',
    ward: '',
    address: '',
    category: '',
    description: '',
    eventImages: [], // Ảnh sự kiện để hiển thị (720x958)
    bannerImage: null, // Ảnh nền sự kiện (1280x720)
    
    // Step 2: Thời gian & Loại vé
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    tickets: [],
    
    // Step 3: Cài đặt
    settings: {
      allowRefund: false,
      maxTicketsPerPerson: '',
      isPublic: true,
      language: 'vi',
      additionalDescription: ''
    },
    
    // Step 4: Thông tin thanh toán
    paymentInfo: {
      beneficiaryName: '',
      bankName: '',
      branch: '',
      accountNumber: '',
      taxCode: '',
      qrImage: null,
      businessType: 'personal',
      invoiceFullName: '',
      invoiceAddress: ''
    }
  });

  // Modal states
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [currentTicket, setCurrentTicket] = useState({
    id: null,
    name: '',
    price: '',
    isFree: false,
    quantity: '',
    maxPerOrder: '',
    description: '',
    saleStartDate: '',
    saleEndDate: '',
    ticketImage: null
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEventImageUpload = (e) => {
    const files = Array.from(e.target.files);
    // TODO: Upload to server and get URLs
    console.log('Event images:', files);
  };

  const handleBannerImageUpload = (e) => {
    const file = e.target.files[0];
    // TODO: Upload to server and get URL
    console.log('Banner image:', file);
  };

  const handlePaymentInfoChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      paymentInfo: {
        ...prev.paymentInfo,
        [name]: value
      }
    }));
  };

  const handleQRImageUpload = (e) => {
    const file = e.target.files[0];
    // TODO: Upload to server and get URL
    console.log('QR image:', file);
    setFormData(prev => ({
      ...prev,
      paymentInfo: {
        ...prev.paymentInfo,
        qrImage: file
      }
    }));
  };

  const handleSettingsChange = (e) => {
    const { name, type, checked, value } = e.target;
    setFormData(prev => ({
      ...prev,
      settings: {
        ...prev.settings,
        [name]: type === 'checkbox' ? checked : value
      }
    }));
  };

  const handleTicketInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCurrentTicket(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTicketImageUpload = (e) => {
    const file = e.target.files[0];
    setCurrentTicket(prev => ({
      ...prev,
      ticketImage: file
    }));
  };

  const openTicketModal = (ticket = null) => {
    if (ticket) {
      setCurrentTicket(ticket);
    } else {
      setCurrentTicket({
        id: null,
        name: '',
        price: '',
        isFree: false,
        quantity: '',
        maxPerOrder: '',
        description: '',
        saleStartDate: '',
        saleEndDate: '',
        ticketImage: null
      });
    }
    setIsTicketModalOpen(true);
  };

  const closeTicketModal = () => {
    setIsTicketModalOpen(false);
  };

  const saveTicket = () => {
    if (!currentTicket.name) {
      alert('Vui lòng nhập tên vé');
      return;
    }

    if (currentTicket.id) {
      // Update existing ticket
      setFormData(prev => ({
        ...prev,
        tickets: prev.tickets.map(t => t.id === currentTicket.id ? currentTicket : t)
      }));
    } else {
      // Add new ticket
      const newTicket = { ...currentTicket, id: Date.now() };
      setFormData(prev => ({
        ...prev,
        tickets: [...prev.tickets, newTicket]
      }));
    }
    closeTicketModal();
  };

  const deleteTicket = (ticketId) => {
    if (window.confirm('Bạn có chắc muốn xóa loại vé này?')) {
      setFormData(prev => ({
        ...prev,
        tickets: prev.tickets.filter(t => t.id !== ticketId)
      }));
    }
  };

  const handleSave = () => {
    console.log('Saving draft:', formData);
    alert('Đã lưu nháp');
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      // Submit form
      console.log('Submitting form:', formData);
      alert('Đã tạo sự kiện thành công!');
      navigate('/my-events');
    }
  };

  const steps = [
    { number: 1, title: 'Thông tin sự kiện' },
    { number: 2, title: 'Thời gian & Loại vé' },
    { number: 3, title: 'Cài đặt' },
    { number: 4, title: 'Thông tin thanh toán' }
  ];

  const eventCategories = [
    'Nhạc sống',
    'Sân khấu & Nghệ thuật',
    'Thể thao',
    'Hội thảo & Sự kiện',
    'Ẩm thực',
    'Triển lãm',
    'Khác'
  ];

  const provinces = ['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Bình Thuận', 'Khánh Hòa'];
  const districts = ['Quận 1', 'Quận 2', 'Quận 3', 'Huyện Hàm Thuận Nam', 'Huyện Tân Phú'];
  const wards = ['Phường Bến Nghé', 'Phường Bến Thành', 'Xã Tân Lập', 'Xã Hàm Liêm'];

  return (
    <AuroraBackground>
      <div className="create-event">
        <div className="create-event-layout">
          {/* Sidebar with Glassmorphism */}
          <motion.aside
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="create-event-sidebar glass-strong"
          >
          <motion.div
            className="organizer-header"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              className="organizer-icon glow-soft"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              📅
            </motion.div>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff', margin: 0 }}>
              Organizer Center
            </h2>
          </motion.div>

          <nav className="sidebar-menu">
            {[
              { icon: '📅', label: 'Sự kiện của tôi', path: '/my-events' },
              { icon: '📊', label: 'Quản lý báo cáo', path: '/reports' },
              { icon: '📋', label: 'Điều khoản cho Ban tổ chức', path: null },
            ].map((item, index) => (
              <motion.button
                key={item.label}
                onClick={() => item.path && navigate(item.path)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/90 hover:text-white hover:bg-slate-800/50 hover:translate-x-1 transition-all duration-300 text-left text-sm font-medium group backdrop-blur-sm border border-transparent hover:border-slate-700/50"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ x: 3, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-lg group-hover:scale-125 transition-transform">{item.icon}</span>
                <span>{item.label}</span>
              </motion.button>
            ))}
          </nav>
        </motion.aside>

        {/* Main Content */}
        <div className="create-event-main">
          {/* Stepper with Aurora Style */}
          <motion.div
            className="stepper"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <motion.div
                  className={`step ${currentStep >= step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}
                  onClick={() => currentStep > step.number && setCurrentStep(step.number)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.1, type: 'spring', stiffness: 300 }}
                >
                  <motion.div
                    className="step-number"
                    animate={{
                      scale: currentStep === step.number ? [1, 1.1, 1] : 1,
                      boxShadow: currentStep === step.number
                        ? ['0 0 20px rgba(102, 126, 234, 0.5)', '0 0 40px rgba(240, 147, 251, 0.7)', '0 0 20px rgba(102, 126, 234, 0.5)']
                        : 'none',
                    }}
                    transition={{
                      duration: 2,
                      repeat: currentStep === step.number ? Infinity : 0,
                    }}
                  >
                    {currentStep > step.number ? '✓' : step.number}
                  </motion.div>
                  <div className={`step-title ${currentStep >= step.number ? 'active' : ''}`}>
                    {step.title}
                  </div>
                </motion.div>
                {index < steps.length - 1 && (
                  <motion.div
                    className={`step-line ${currentStep > step.number ? 'completed' : ''}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: currentStep > step.number ? 1 : 0.3 }}
                    transition={{ duration: 0.5 }}
                  />
                )}
              </React.Fragment>
            ))}
          </motion.div>

          {/* Action Buttons - Top */}
          <div className="action-buttons-top">
            <RippleButton className="btn-save ripple-subtle" onClick={handleSave}>Lưu</RippleButton>
            <RippleButton className="btn-next" onClick={handleNext}>
              {currentStep === 4 ? 'Hoàn thành' : 'Tiếp tục'}
            </RippleButton>
          </div>

          {/* Form Content */}
          <div className="form-container">
            {currentStep === 1 && (
              <div>
              <>
                {/* Upload Images Section */}
                <div className="form-section">
                  <h3 className="section-title">
                    Upload hình ảnh
                  </h3>
                  <a href="#" className="link-preview">Xem ví trị hiển thị các ảnh</a>

                  <div className="upload-grid">
                    {/* Event Images Upload */}
                    <div className="upload-box">
                      <input 
                        type="file" 
                        id="eventImages" 
                        multiple 
                        accept="image/*"
                        onChange={handleEventImageUpload}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="eventImages" className="upload-area">
                        <div className="upload-icon">🖼️</div>
                        <p className="upload-text">
                          Thêm ảnh sự kiện để<br/>
                          hiển thị ở các vị trí khác<br/>
                          (720x958)
                        </p>
                      </label>
                    </div>

                    {/* Banner Image Upload */}
                    <div className="upload-box banner">
                      <input 
                        type="file" 
                        id="bannerImage" 
                        accept="image/*"
                        onChange={handleBannerImageUpload}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="bannerImage" className="upload-area">
                        <div className="upload-icon">🖼️</div>
                        <p className="upload-text">
                          Thêm ảnh nền sự kiện<br/>
                          (1280x720)
                        </p>
                      </label>
                    </div>
                  </div>
                  <p className="upload-note">Vui lòng tải lên ảnh đại diện sự kiện</p>
                </div>

                {/* Event Location Section */}
                <div className="form-section">
                  <h3 className="section-title">
                    Địa chỉ sự kiện
                  </h3>
                  
                  <div className="radio-group">
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="eventType" 
                        value="offline"
                        checked={formData.eventType === 'offline'}
                        onChange={handleInputChange}
                      />
                      <span className="radio-text">Sự kiện Offline</span>
                    </label>
                    <label className="radio-label">
                      <input 
                        type="radio" 
                        name="eventType" 
                        value="online"
                        checked={formData.eventType === 'online'}
                        onChange={handleInputChange}
                      />
                      <span className="radio-text">Sự kiện Online</span>
                    </label>
                  </div>

                  {/* Location Name */}
                  <div className="form-group">
                    <label className="form-label">
                      Tên địa điểm
                    </label>
                    <input 
                      type="text"
                      name="locationName"
                      value={formData.locationName}
                      onChange={handleInputChange}
                      className="form-input"
                      maxLength={80}
                    />
                    <div className="char-count">{formData.locationName.length} / 80</div>
                  </div>

                  {/* Province & District */}
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Tỉnh/Thành
                      </label>
                      <select 
                        name="province"
                        value={formData.province}
                        onChange={handleInputChange}
                        className="form-select"
                      >
                        <option value="">Chọn tỉnh/thành</option>
                        {provinces.map(province => (
                          <option key={province} value={province}>{province}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Quận/Huyện</label>
                      <select 
                        name="district"
                        value={formData.district}
                        onChange={handleInputChange}
                        className="form-select"
                      >
                        <option value="">Chọn quận/huyện</option>
                        {districts.map(district => (
                          <option key={district} value={district}>{district}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Ward & Address */}
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Phường/Xã</label>
                      <select 
                        name="ward"
                        value={formData.ward}
                        onChange={handleInputChange}
                        className="form-select"
                      >
                        <option value="">Chọn phường/xã</option>
                        {wards.map(ward => (
                          <option key={ward} value={ward}>{ward}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Số nhà, đường
                      </label>
                      <input 
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="form-input"
                        maxLength={80}
                      />
                      <div className="char-count">{formData.address.length} / 80</div>
                    </div>
                  </div>
                </div>

                {/* Event Category */}
                <div className="form-section">
                  <h3 className="section-title">
                    Thể loại sự kiện
                  </h3>
                  <select 
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="">Chọn thể loại</option>
                    {eventCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Event Description */}
                <div className="form-section">
                  <h3 className="section-title">
                    Thông tin sự kiện
                  </h3>
                  
                  {/* Rich Text Editor Toolbar */}
                  <div className="editor-toolbar">
                    <button type="button" className="toolbar-btn">↶</button>
                    <button type="button" className="toolbar-btn">↷</button>
                    <select className="toolbar-select">
                      <option>Paragraph</option>
                      <option>Heading 1</option>
                      <option>Heading 2</option>
                    </select>
                    <select className="toolbar-select">
                      <option>14px</option>
                      <option>16px</option>
                      <option>18px</option>
                    </select>
                    <button type="button" className="toolbar-btn"><strong>B</strong></button>
                    <button type="button" className="toolbar-btn"><em>I</em></button>
                    <button type="button" className="toolbar-btn"><u>U</u></button>
                    <button type="button" className="toolbar-btn">A▼</button>
                    <button type="button" className="toolbar-btn">≡</button>
                    <button type="button" className="toolbar-btn">≡</button>
                    <button type="button" className="toolbar-btn">≡</button>
                    <button type="button" className="toolbar-btn">≡</button>
                    <button type="button" className="toolbar-btn">•</button>
                    <button type="button" className="toolbar-btn">1.</button>
                    <button type="button" className="toolbar-btn">⇥</button>
                    <button type="button" className="toolbar-btn">⇤</button>
                    <button type="button" className="toolbar-btn">🖼️</button>
                    <button type="button" className="toolbar-btn">▶</button>
                    <button type="button" className="toolbar-btn">&lt;/&gt;</button>
                  </div>

                  {/* Description Content */}
                  <div className="editor-content">
                    <div className="content-preview">
                      <h4>Giới thiệu sự kiện:</h4>
                      <p>[Tóm tắt ngắn gọn về sự kiện: Nội dung chính của sự kiện, điểm đặc sắc nhất và lý do khiến người tham gia không nên bỏ lỡ]</p>
                      
                      <h4>Chi tiết sự kiện:</h4>
                      <ul>
                        <li><strong>Chương trình chính:</strong> [Liệt kê những hoạt động nổi bật trong sự kiện: các phần trình diễn, khách mời đặc biệt, lịch trình các tiết mục cụ thể nếu có.]</li>
                        <li><strong>Khách mời:</strong> [Thông tin về các khách mời đặc biệt, nghệ sĩ, diễn giả sẽ tham gia sự kiện. Có thể bao gồm phần mô tả ngắn gọn về họ và những gì họ sẽ mang lại cho sự kiện.]</li>
                        <li><strong>Trải nghiệm đặc biệt:</strong> [Nêu có các hoạt động đặc biệt khác như workshop, khu trải nghiệm, photo booth, khu vực check-in hay các phần quà/ưu đãi dành riêng cho người tham dự.]</li>
                      </ul>

                      <h4>Điều khoản và điều kiện:</h4>
                      <p>[TnC] sự kiện</p>
                      <p>Lưu ý về điều khoản trẻ em</p>
                      <p>Lưu ý về điều khoản VAT</p>
                    </div>

                    <textarea 
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="form-textarea"
                      placeholder="Nhập mô tả sự kiện..."
                      rows={10}
                    />
                  </div>
                </div>
              </>
              </div>
            )}

            {currentStep === 2 && (
              <div>
              <>
                {/* Time Section */}
                <div className="form-section">
                  <h3 className="section-title">Thời Gian</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Thời gian bắt đầu
                      </label>
                      <input 
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Giờ bắt đầu
                      </label>
                      <input 
                        type="time"
                        name="startTime"
                        value={formData.startTime}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">
                        Thời gian kết thúc
                      </label>
                      <input 
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        Giờ kết thúc
                      </label>
                      <input 
                        type="time"
                        name="endTime"
                        value={formData.endTime}
                        onChange={handleInputChange}
                        className="form-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Tickets Section */}
                <div className="form-section">
                  <h3 className="section-title">Loại vé</h3>
                  
                  {/* Ticket List */}
                  {formData.tickets.length > 0 && (
                    <div className="ticket-list">
                      {formData.tickets.map((ticket) => (
                        <div key={ticket.id} className="ticket-item">
                          <div className="ticket-icon">🎫</div>
                          <div className="ticket-info">
                            <div className="ticket-name">{ticket.name}</div>
                            <div className="ticket-price">
                              {ticket.isFree ? 'Miễn phí' : `${parseInt(ticket.price).toLocaleString('vi-VN')} VNĐ`}
                            </div>
                          </div>
                          <div className="ticket-actions">
                            <RippleButton 
                              type="button"
                              onClick={() => openTicketModal(ticket)}
                              className="btn-edit ripple-subtle"
                            >
                              ✏️
                            </RippleButton>
                            <RippleButton 
                              type="button"
                              onClick={() => deleteTicket(ticket.id)}
                              className="btn-delete ripple-subtle"
                            >
                              🗑️
                            </RippleButton>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Ticket Button */}
                  <RippleButton 
                    type="button"
                    onClick={() => openTicketModal()}
                    className="btn-add-ticket"
                  >
                    <span className="plus-icon">+</span> Tạo loại vé mới
                  </RippleButton>

                  {/* Discount Code Button */}
                  <RippleButton 
                    type="button"
                    className="btn-add-discount"
                  >
                    <span className="plus-icon">+</span> Tạo mã giảm giá
                  </RippleButton>
                </div>
              </>
              </div>
            )}

            {currentStep === 3 && (
              <div>
              <div className="form-section">
                <h3 className="section-title">Cài đặt sự kiện</h3>

                <div className="settings-grid">
                  {/* Cho phép hoàn vé */}
                  <div className="setting-item">
                    <div className="setting-icon">💳</div>
                    <div className="setting-content">
                      <div className="setting-header">
                        <label className="form-label">Cho phép hoàn vé</label>
                        <span className="badge badge-neutral">Khuyến nghị</span>
                      </div>
                      <p className="help-text">Bật nếu bạn chấp nhận hoàn/đổi vé theo chính sách của sự kiện.</p>
                      <label className="checkbox-label">
                        <input 
                          type="checkbox"
                          name="allowRefund"
                          checked={!!formData.settings.allowRefund}
                          onChange={handleSettingsChange}
                        />
                        <span>Cho phép hoàn vé</span>
                      </label>
                    </div>
                  </div>

                  {/* Giới hạn số lượng vé mỗi người có thể mua */}
                  <div className="setting-item">
                    <div className="setting-icon">🧾</div>
                    <div className="setting-content">
                      <label className="form-label">Giới hạn vé cho mỗi khách</label>
                      <p className="help-text">Giảm thiểu gom vé. Để 0 hoặc trống nếu không giới hạn.</p>
                      <div className="input-with-suffix">
                        <input 
                          type="number"
                          name="maxTicketsPerPerson"
                          value={formData.settings.maxTicketsPerPerson}
                          onChange={handleSettingsChange}
                          className="form-input"
                          min="0"
                          placeholder="0"
                          aria-label="Giới hạn vé mỗi khách"
                        />
                        <span className="suffix">vé/khách</span>
                      </div>
                    </div>
                  </div>

                  {/* Bật/tắt hiển thị công khai sự kiện */}
                  <div className="setting-item">
                    <div className="setting-icon">🌐</div>
                    <div className="setting-content">
                      <label className="form-label">Hiển thị công khai</label>
                      <p className="help-text">Cho phép sự kiện xuất hiện trong kết quả tìm kiếm và danh mục.</p>
                      <div className="toggle-row">
                        <span className="toggle-label off">Tắt</span>
                        <label className="switch" aria-label="Bật công khai sự kiện">
                          <input 
                            type="checkbox"
                            name="isPublic"
                            checked={!!formData.settings.isPublic}
                            onChange={handleSettingsChange}
                          />
                          <span className="slider" />
                        </label>
                        <span className="toggle-label on">Bật</span>
                      </div>
                    </div>
                  </div>

                  {/* Chọn ngôn ngữ hiển thị */}
                  <div className="setting-item">
                    <div className="setting-icon">🈯</div>
                    <div className="setting-content">
                      <label className="form-label">Ngôn ngữ hiển thị</label>
                      <p className="help-text">Ngôn ngữ này sẽ áp dụng cho trang sự kiện và vé.</p>
                      <div className="language-row">
                        <select 
                          name="language"
                          value={formData.settings.language}
                          onChange={handleSettingsChange}
                          className="form-select language-select"
                          aria-label="Chọn ngôn ngữ hiển thị"
                        >
                          <option value="vi">Tiếng Việt</option>
                          <option value="en">English</option>
                        </select>
                        <span className={`language-badge ${formData.settings.language === 'vi' ? 'vi' : 'en'}`}>
                          {formData.settings.language === 'vi' ? 'VI' : 'EN'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mô tả thêm */}
                  <div className="setting-item setting-span-2">
                    <div className="setting-icon">📝</div>
                    <div className="setting-content">
                      <label className="form-label">Mô tả thêm</label>
                      <p className="help-text">Gợi ý về lưu ý tham gia, chính sách, hoặc nội dung đặc biệt.</p>
                      <textarea 
                        name="additionalDescription"
                        value={formData.settings.additionalDescription}
                        onChange={handleSettingsChange}
                        className="form-textarea"
                        rows={5}
                        placeholder="Ví dụ: Vui lòng đến trước 15 phút để check-in..."
                      />
                    </div>
                  </div>
                </div>

                <div className="tip-box">
                  <div className="tip-icon">💡</div>
                  <div className="tip-content">
                    <div className="tip-title">Mẹo tối ưu chuyển đổi</div>
                    <div className="tip-text">Bật hiển thị công khai và cung cấp mô tả rõ ràng giúp tăng tỉ lệ bán vé.</div>
                  </div>
                </div>
              </div>
              </div>
            )}

            {currentStep === 4 && (
              <div>
              <div className="form-section">
                <h3 className="section-title">Thông tin thanh toán</h3>
                
                <div className="payment-notice">
                  <p>
                    Ticketbox sẽ thanh toán cho bạn vào thứ 5 hàng tuần.
                  </p>
                  <p>
                    Phí dịch vụ của nền tảng đối với từng giao dịch là<strong> 5% + 1.5%</strong> (phí thanh toán qua cổng thanh toán điện tử) + <strong>3.000 VNĐ</strong>. Ví dụ: Nếu bạn bán được 1 vé có giá trị <strong>100.000 đồng</strong>, bạn sẽ nhận được số tiền là:
                  </p>
                  <p className="formula">
                    100.000 - (100.000 × (5% + 1.5%)) - 3.000 = 90.500 đồng (chưa bao gồm phí chuyển khoản nếu có)
                  </p>
                </div>

                {/* Phần 1: Thông tin Ngân hàng */}
                <div className="subsection-title">Thông tin ngân hàng</div>

                <div className="form-group">
                  <label className="form-label">
                    Họ và tên người thụ hưởng
                  </label>
                  <input 
                    type="text"
                    name="beneficiaryName"
                    value={formData.paymentInfo.beneficiaryName}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.beneficiaryName.length} / 100</div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Tên ngân hàng
                  </label>
                  <input 
                    type="text"
                    name="bankName"
                    value={formData.paymentInfo.bankName}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.bankName.length} / 100</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Chi nhánh</label>
                  <input 
                    type="text"
                    name="branch"
                    value={formData.paymentInfo.branch}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.branch.length} / 100</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Hoặc ảnh QR</label>
                  <div className="qr-upload-area">
                    <input 
                      type="file" 
                      id="qrImage" 
                      accept="image/*"
                      onChange={handleQRImageUpload}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="qrImage" className="qr-upload-label">
                      {formData.paymentInfo.qrImage ? (
                        <div className="qr-preview">
                          <span>✓ Đã tải lên QR code</span>
                        </div>
                      ) : (
                        <div className="qr-placeholder">
                          <div className="qr-icon">📷</div>
                          <p>Tải lên<br/>QR</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Số tài khoản
                  </label>
                  <input 
                    type="text"
                    name="accountNumber"
                    value={formData.paymentInfo.accountNumber}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.accountNumber.length} / 100</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Mã số thuế</label>
                  <input 
                    type="text"
                    name="taxCode"
                    value={formData.paymentInfo.taxCode}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.taxCode.length} / 100</div>
                </div>

                {/* Phần 2: Hóa đơn đỏ */}
                <div className="subsection-title">Hóa đơn đỏ</div>

                <div className="form-group">
                  <label className="form-label">Loại hình kinh doanh</label>
                  <select 
                    name="businessType"
                    value={formData.paymentInfo.businessType}
                    onChange={handlePaymentInfoChange}
                    className="form-select"
                  >
                    <option value="personal">Cá nhân</option>
                    <option value="company">Doanh nghiệp</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Họ tên</label>
                  <input 
                    type="text"
                    name="invoiceFullName"
                    value={formData.paymentInfo.invoiceFullName}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.invoiceFullName.length} / 100</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Địa chỉ</label>
                  <input 
                    type="text"
                    name="invoiceAddress"
                    value={formData.paymentInfo.invoiceAddress}
                    onChange={handlePaymentInfoChange}
                    className="form-input"
                    maxLength={100}
                  />
                  <div className="char-count">{formData.paymentInfo.invoiceAddress.length} / 100</div>
                </div>
              </div>
              </div>
            )}
          </div>

          {/* Action Buttons - Bottom */}
          <div className="action-buttons-bottom">
            <RippleButton className="btn-save ripple-subtle" onClick={handleSave}>Lưu</RippleButton>
            <RippleButton className="btn-next" onClick={handleNext}>
              {currentStep === 4 ? 'Hoàn thành' : 'Tiếp tục'}
            </RippleButton>
          </div>
        </div>
      </div>

      {/* Ticket Modal */}
      {isTicketModalOpen && (
        <div className="modal-overlay" onClick={closeTicketModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Tạo loại vé mới</h3>
              <RippleButton className="modal-close ripple-subtle" onClick={closeTicketModal}>×</RippleButton>
            </div>

            <div className="modal-body">
              {/* Ticket Name */}
              <div className="form-group">
                <label className="form-label">
                  Tên vé
                </label>
                <input 
                  type="text"
                  name="name"
                  value={currentTicket.name}
                  onChange={handleTicketInputChange}
                  className="form-input"
                />
              </div>

              {/* Price Section */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Giá vé/Loại vé
                  </label>
                  <input 
                    type="number"
                    name="price"
                    value={currentTicket.price}
                    onChange={handleTicketInputChange}
                    className="form-input"
                    disabled={currentTicket.isFree}
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox"
                      name="isFree"
                      checked={currentTicket.isFree}
                      onChange={handleTicketInputChange}
                    />
                    <span>Miễn phí</span>
                  </label>
                </div>
              </div>

              {/* Quantity and Limits */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Số lượng vé bán tối đa (Có thể để trống)</label>
                  <input 
                    type="number"
                    name="quantity"
                    value={currentTicket.quantity}
                    onChange={handleTicketInputChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Số lượng vé được mua tối đa (Mỗi khách)</label>
                  <input 
                    type="number"
                    name="maxPerOrder"
                    value={currentTicket.maxPerOrder}
                    onChange={handleTicketInputChange}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Sale Period */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Thời gian bắt đầu bán vé</label>
                  <input 
                    type="datetime-local"
                    name="saleStartDate"
                    value={currentTicket.saleStartDate}
                    onChange={handleTicketInputChange}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Thời gian kết thúc bán vé</label>
                  <input 
                    type="datetime-local"
                    name="saleEndDate"
                    value={currentTicket.saleEndDate}
                    onChange={handleTicketInputChange}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label className="form-label">Thông tin vé</label>
                <textarea 
                  name="description"
                  value={currentTicket.description}
                  onChange={handleTicketInputChange}
                  className="form-textarea"
                  rows={4}
                  placeholder="Nhập mô tả về vé..."
                />
              </div>

              {/* Ticket Image */}
              <div className="form-group">
                <label className="form-label">Hình ảnh vé</label>
                <div className="ticket-image-upload">
                  <input 
                    type="file" 
                    id="ticketImage" 
                    accept="image/*"
                    onChange={handleTicketImageUpload}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="ticketImage" className="ticket-upload-label">
                    {currentTicket.ticketImage ? (
                      <div className="image-preview">
                        <span>✓ Đã chọn ảnh</span>
                      </div>
                    ) : (
                      <div className="upload-placeholder">
                        <div className="upload-icon">📷</div>
                        <p>Tải lên<br/>ảnh</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <RippleButton className="btn-modal-save" onClick={saveTicket}>
                Lưu
              </RippleButton>
            </div>
          </div>
        </div>
      )}
      </div>
    </AuroraBackground>
  );
}

export default CreateEvent;

