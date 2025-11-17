import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AuroraBackground from '../../components/common/AuroraBackground';
import KineticText from '../../components/common/KineticText';
import RippleButton from '../../components/common/RippleButton';

function CreateEventAurora() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  
  // Form data state (giữ nguyên logic)
  const [formData, setFormData] = useState({
    eventType: 'offline',
    locationName: '',
    province: '',
    district: '',
    ward: '',
    address: '',
    category: '',
    description: '',
    eventImages: [],
    bannerImage: null,
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: '',
    tickets: [],
    settings: {
      allowRefund: false,
      maxTicketsPerPerson: '',
      isPublic: true,
      language: 'vi',
      additionalDescription: ''
    },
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

  const steps = [
    { number: 1, title: 'Thông tin sự kiện' },
    { number: 2, title: 'Thời gian & Loại vé' },
    { number: 3, title: 'Cài đặt' },
    { number: 4, title: 'Thông tin thanh toán' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      console.log('Submitting form:', formData);
      navigate('/my-events');
    }
  };

  const handleSave = () => {
    console.log('Saving draft:', formData);
  };

  return (
    <AuroraBackground>
      <div className="min-h-screen flex">
        {/* Glassmorphism Sidebar */}
        <motion.aside
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-72 glass-strong border-r border-white/10 p-6 fixed left-0 top-0 h-full z-50"
        >
          <motion.div
            className="mb-8"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl glow-soft">
                📅
              </div>
              <KineticText variant="heading" className="text-xl font-bold text-white">
                Organizer Center
              </KineticText>
            </div>
          </motion.div>

          <nav className="space-y-2">
            {[
              { icon: '📅', label: 'Sự kiện của tôi', path: '/my-events' },
              { icon: '📊', label: 'Quản lý báo cáo', path: '/reports' },
              { icon: '📋', label: 'Điều khoản cho Ban tổ chức', path: '#' },
            ].map((item, index) => (
              <motion.button
                key={item.label}
                onClick={() => item.path !== '#' && navigate(item.path)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl glass hover:glass-strong transition-all duration-300 text-left group"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ x: 5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="text-xl group-hover:scale-125 transition-transform">{item.icon}</span>
                <span className="text-white/90 group-hover:text-white transition-colors">{item.label}</span>
              </motion.button>
            ))}
          </nav>
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 ml-72 p-8">
          {/* Stepper with Aurora Style */}
          <motion.div
            className="flex items-center justify-center gap-4 mb-8"
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <motion.div
                  className="flex flex-col items-center cursor-pointer"
                  onClick={() => currentStep > step.number && setCurrentStep(step.number)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                      currentStep >= step.number
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 glow-strong shadow-lg shadow-purple-500/50'
                        : 'glass border border-white/20'
                    }`}
                    animate={{
                      scale: currentStep === step.number ? [1, 1.1, 1] : 1,
                    }}
                    transition={{
                      duration: 2,
                      repeat: currentStep === step.number ? Infinity : 0,
                    }}
                  >
                    {currentStep > step.number ? '✓' : step.number}
                  </motion.div>
                  <KineticText
                    variant="subtle"
                    className={`text-sm mt-2 ${
                      currentStep >= step.number ? 'text-white' : 'text-white/50'
                    }`}
                  >
                    {step.title}
                  </KineticText>
                </motion.div>
                {index < steps.length - 1 && (
                  <motion.div
                    className={`h-1 w-16 ${
                      currentStep > step.number
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                        : 'glass border border-white/10'
                    }`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: currentStep > step.number ? 1 : 0.3 }}
                  />
                )}
              </React.Fragment>
            ))}
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            className="flex justify-end gap-4 mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <motion.button
              onClick={handleSave}
              className="px-6 py-3 rounded-xl glass border border-white/20 hover:glass-strong transition-all duration-300 text-white"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              Lưu
            </motion.button>
            <motion.button
              onClick={handleNext}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold glow-soft hover:glow-strong transition-all duration-300"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              {currentStep === 4 ? 'Hoàn thành' : 'Tiếp tục'}
            </motion.button>
          </motion.div>

          {/* Form Content with Glassmorphism */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-strong rounded-2xl p-8 mb-8"
            >
              <KineticText variant="heading" className="text-2xl font-bold mb-6 block">
                {steps[currentStep - 1].title}
              </KineticText>

              {/* Step 3: Settings Form Example */}
              {currentStep === 3 && (
                <div className="grid grid-cols-2 gap-6">
                  <motion.div
                    className="glass rounded-xl p-6 border border-white/10"
                    whileHover={{ scale: 1.02, y: -4 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center text-xl">
                        💳
                      </div>
                      <KineticText variant="default" className="font-semibold">
                        Cho phép hoàn vé
                      </KineticText>
                    </div>
                    <p className="text-white/60 text-sm mb-4">
                      Bật nếu bạn chấp nhận hoàn/đổi vé theo chính sách của sự kiện.
                    </p>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        name="allowRefund"
                        checked={formData.settings.allowRefund}
                        onChange={handleSettingsChange}
                        className="w-5 h-5 rounded border-white/30 bg-transparent text-purple-500 focus:ring-2 focus:ring-purple-500"
                      />
                      <span className="text-white/90">Cho phép hoàn vé</span>
                    </label>
                  </motion.div>

                  {/* Add more settings cards similarly */}
                </div>
              )}

              {/* Step 4: Payment Form Example */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <motion.div
                    className="glass rounded-xl p-6 border border-white/10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <label className="block text-white/90 mb-2 font-medium">
                      Họ và tên người thụ hưởng
                    </label>
                    <input
                      type="text"
                      name="beneficiaryName"
                      value={formData.paymentInfo.beneficiaryName}
                      onChange={handlePaymentInfoChange}
                      className="w-full px-4 py-3 rounded-xl glass border border-white/20 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 bg-white/5 text-white placeholder-white/40 outline-none transition-all"
                      placeholder="Nhập họ và tên"
                    />
                    <div className="text-right text-xs text-white/50 mt-1">
                      {formData.paymentInfo.beneficiaryName.length} / 100
                    </div>
                  </motion.div>

                  {/* Add more payment fields similarly */}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </AuroraBackground>
  );
}

export default CreateEventAurora;




