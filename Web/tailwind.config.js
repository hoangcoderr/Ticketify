/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        aurora: {
          primary: "#667eea",
          secondary: "#764ba2",
          accent: "#f093fb",
          warm: "#feca57",
          cool: "#48cae4",
        },
      },
      backgroundImage: {
        "aurora-gradient":
          "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #feca57 75%, #48cae4 100%)",
        "aurora-soft":
          "linear-gradient(135deg, rgba(102, 126, 234, 0.4) 0%, rgba(118, 75, 162, 0.4) 25%, rgba(240, 147, 251, 0.4) 50%, rgba(254, 202, 87, 0.4) 75%, rgba(72, 202, 228, 0.4) 100%)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "aurora-flow": "aurora-flow 20s ease infinite",
        float: "float 6s ease-in-out infinite",
        glow: "glow 2s ease-in-out infinite alternate",
        fadeIn: "fadeIn 0.3s ease-out",
        slideUp: "slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        ripple: "ripple 0.6s ease-out",
      },
      keyframes: {
        "aurora-flow": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(102, 126, 234, 0.5)" },
          "100%": { boxShadow: "0 0 30px rgba(240, 147, 251, 0.8)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": {
            opacity: "0",
            transform: "translateY(-50px) scale(0.9)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0) scale(1)",
          },
        },
        "slide-up": {
          "0%": { transform: "translateY(50px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        ripple: {
          "0%": {
            transform: "scale(0)",
            opacity: "1",
          },
          "50%": {
            opacity: "0.5",
          },
          "100%": {
            transform: "scale(2)",
            opacity: "0",
          },
        },
      },
      transitionDelay: {
        700: "700ms",
        1000: "1000ms",
      },
    },
  },
  plugins: [
    function ({ addUtilities }) {
      addUtilities({
        ".scrollbar-hide": {
          /* IE and Edge */
          "-ms-overflow-style": "none",
          /* Firefox */
          "scrollbar-width": "none",
          /* Safari and Chrome */
          "&::-webkit-scrollbar": {
            display: "none",
          },
        },
      });
    },
  ],
};
