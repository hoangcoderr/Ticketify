import React from 'react';
import { motion } from 'framer-motion';

const KineticText = ({ children, className = '', variant = 'default' }) => {
  const text = children.toString();
  
  const variants = {
    default: {
      hover: { 
        y: -5, 
        scale: 1.05,
        textShadow: '0 0 20px rgba(102, 126, 234, 0.5)',
      },
      transition: { 
        type: 'spring', 
        stiffness: 400, 
        damping: 17 
      },
    },
    heading: {
      hover: { 
        y: -8, 
        scale: 1.08,
        textShadow: '0 0 30px rgba(240, 147, 251, 0.7)',
      },
      transition: { 
        type: 'spring', 
        stiffness: 300, 
        damping: 15 
      },
    },
    subtle: {
      hover: { 
        y: -2, 
        scale: 1.02,
      },
      transition: { 
        type: 'spring', 
        stiffness: 500, 
        damping: 20 
      },
    },
  };

  return (
    <motion.span
      className={`kinetic-text inline-block ${className}`}
      whileHover={variants[variant].hover}
      transition={variants[variant].transition}
    >
      {text.split('').map((letter, index) => (
        <motion.span
          key={index}
          className="kinetic-letter inline-block"
          whileHover={{
            y: -8,
            rotate: [0, -5, 5, -5, 0],
          }}
          transition={{
            delay: index * 0.01,
            type: 'spring',
            stiffness: 400,
            damping: 17,
          }}
          style={{ display: letter === ' ' ? 'inline' : 'inline-block' }}
        >
          {letter === ' ' ? '\u00A0' : letter}
        </motion.span>
      ))}
    </motion.span>
  );
};

export default KineticText;




