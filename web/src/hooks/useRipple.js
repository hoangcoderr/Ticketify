import { useState, useCallback } from 'react';

/**
 * Custom hook for button ripple effect
 * Usage: const ripples = useRipple();
 * Add to button: onClick={(e) => { ripples.create(e); yourOnClick(); }}
 */
export const useRipple = () => {
  const [rippleArray, setRippleArray] = useState([]);

  const addRipple = useCallback((event) => {
    const rippleContainer = event.currentTarget.getBoundingClientRect();
    const size = Math.max(rippleContainer.width, rippleContainer.height);
    const x = event.clientX - rippleContainer.left - size / 2;
    const y = event.clientY - rippleContainer.top - size / 2;

    const newRipple = {
      x,
      y,
      size,
      id: Date.now()
    };

    setRippleArray((prevRipples) => [...prevRipples, newRipple]);

    // Remove ripple after animation completes
    setTimeout(() => {
      setRippleArray((prevRipples) => 
        prevRipples.filter((ripple) => ripple.id !== newRipple.id)
      );
    }, 600);
  }, []);

  return { ripples: rippleArray, addRipple };
};


