/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aurora: {
          primary: '#667eea',
          secondary: '#764ba2',
          accent: '#f093fb',
          warm: '#feca57',
          cool: '#48cae4',
        },
      },
      backgroundImage: {
        'aurora-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #feca57 75%, #48cae4 100%)',
        'aurora-soft': 'linear-gradient(135deg, rgba(102, 126, 234, 0.4) 0%, rgba(118, 75, 162, 0.4) 25%, rgba(240, 147, 251, 0.4) 50%, rgba(254, 202, 87, 0.4) 75%, rgba(72, 202, 228, 0.4) 100%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'aurora-flow': 'aurora-flow 20s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'aurora-flow': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'glow': {
          '0%': { boxShadow: '0 0 20px rgba(102, 126, 234, 0.5)' },
          '100%': { boxShadow: '0 0 30px rgba(240, 147, 251, 0.8)' },
        },
      },
    },
  },
  plugins: [],
}




