/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9e9ff',
          200: '#b7d5ff',
          300: '#85b7ff',
          400: '#4f90ff',
          500: '#1f6dff',
          600: '#0b4eda',
          700: '#093cb0',
          800: '#0b368b',
          900: '#0f306f',
        },
        accent: '#22c55e',
        warning: '#f97316',
        danger: '#ef4444',
      },
      boxShadow: {
        card: '0 3px 15px rgba(15, 48, 111, 0.08)',
      },
    },
  },
  plugins: [],
};
