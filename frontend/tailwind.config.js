/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#1e40af', light: '#3b82f6', dark: '#1e3a8a' },
        success: { DEFAULT: '#16a34a', light: '#22c55e' },
        danger: { DEFAULT: '#dc2626', light: '#ef4444' },
        warning: { DEFAULT: '#d97706', light: '#f59e0b' },
      },
    },
  },
  plugins: [],
}
