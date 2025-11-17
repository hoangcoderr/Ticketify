import React from 'react';
import { useRipple } from '../../hooks/useRipple';
import './RippleButton.css';

/**
 * Button with ripple effect
 * Usage: <RippleButton onClick={handler} className="your-class">Text</RippleButton>
 */
function RippleButton({ 
  children, 
  onClick, 
  className = '', 
  type = 'button',
  disabled = false,
  style = {},
  ...props 
}) {
  const { ripples, addRipple } = useRipple();

  const handleClick = (e) => {
    if (!disabled) {
      addRipple(e);
      if (onClick) {
        onClick(e);
      }
    }
  };

  return (
    <button
      type={type}
      className={`ripple-button ${className}`}
      onClick={handleClick}
      disabled={disabled}
      style={style}
      {...props}
    >
      {children}
      <div className="ripple-container">
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="ripple"
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}
      </div>
    </button>
  );
}

export default RippleButton;


