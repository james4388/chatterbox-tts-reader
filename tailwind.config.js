/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'rgba(15, 23, 42, 0.85)',
        surface: 'rgba(30, 41, 59, 0.95)',
        border: 'rgba(51, 65, 85, 0.5)',
        primary: '#3b82f6',
        primaryHover: '#60a5fa',
        text: '#f8fafc',
        textMuted: '#94a3b8'
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
