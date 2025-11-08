import { useRipple } from "../../hooks/useRipple";

function RippleButton({
  children,
  onClick,
  className = "",
  type = "button",
  disabled = false,
  rippleColor = "light",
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

  // Ripple color variants
  const rippleColorMap = {
    light: "bg-white/60",
    dark: "bg-black/20",
    green: "bg-green-500/40",
    subtle: "bg-green-500/15",
  };

  const rippleColorClass = rippleColorMap[rippleColor] || rippleColorMap.light;

  return (
    <button
      type={type}
      className={`relative overflow-hidden cursor-pointer ${
        disabled ? "cursor-not-allowed opacity-60" : ""
      } ${className}`}
      onClick={handleClick}
      disabled={disabled}
      style={{ WebkitTapHighlightColor: "transparent" }}
      {...props}
    >
      {children}

      {/* Ripple Container */}
      <span className="absolute inset-0 overflow-hidden pointer-events-none">
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className={`absolute rounded-full ${rippleColorClass} animate-ripple pointer-events-none`}
            style={{
              left: ripple.x,
              top: ripple.y,
              width: ripple.size,
              height: ripple.size,
            }}
          />
        ))}
      </span>
    </button>
  );
}

export default RippleButton;
