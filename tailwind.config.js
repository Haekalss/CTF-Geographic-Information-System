/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'ctf-primary': '#1a1a2e',
        'ctf-secondary': '#16213e',
        'ctf-accent': '#0f3460',
        'ctf-highlight': '#e94560',
        'ctf-success': '#00ff88',
        'ctf-gold': '#ffd700',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(233, 69, 96, 0.5)' },
          '50%': { boxShadow: '0 0 40px rgba(233, 69, 96, 0.8)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
