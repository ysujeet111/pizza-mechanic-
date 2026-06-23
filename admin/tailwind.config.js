/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'mechanic-bg': '#0B0B0F',
        'mechanic-card': 'rgba(255, 255, 255, 0.03)',
        'mechanic-orange': '#FF5E00',
        'mechanic-text': '#E0E0E0',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
