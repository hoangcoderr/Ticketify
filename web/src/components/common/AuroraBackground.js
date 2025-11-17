import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const AuroraBackground = ({ children, intensity = 1 }) => {
  const [timeOfDay, setTimeOfDay] = useState('day');
  
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 12) {
      setTimeOfDay('morning');
    } else if (hour >= 12 && hour < 18) {
      setTimeOfDay('afternoon');
    } else if (hour >= 18 && hour < 22) {
      setTimeOfDay('evening');
    } else {
      setTimeOfDay('night');
    }
  }, []);

  const gradients = {
    morning: 'linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(240, 147, 251, 0.2) 50%, rgba(254, 202, 87, 0.3) 100%)',
    afternoon: 'linear-gradient(135deg, rgba(102, 126, 234, 0.4) 0%, rgba(118, 75, 162, 0.3) 50%, rgba(254, 202, 87, 0.4) 100%)',
    evening: 'linear-gradient(135deg, rgba(118, 75, 162, 0.5) 0%, rgba(240, 147, 251, 0.4) 50%, rgba(254, 202, 87, 0.3) 100%)',
    night: 'linear-gradient(135deg, rgba(72, 202, 228, 0.3) 0%, rgba(118, 75, 162, 0.5) 50%, rgba(102, 126, 234, 0.4) 100%)',
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden" style={{ margin: 0, padding: 0, top: 0 }}>
      {/* Animated Aurora Background */}
      <motion.div
        className="fixed inset-0 -z-10"
        style={{
          background: gradients[timeOfDay],
          backgroundSize: '400% 400%',
        }}
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      
      {/* Animated Gradient Overlay */}
      <motion.div
        className="fixed inset-0 -z-10 opacity-30"
        style={{
          background: 'radial-gradient(ellipse at top, rgba(102, 126, 234, 0.4) 0%, transparent 50%)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default AuroraBackground;

