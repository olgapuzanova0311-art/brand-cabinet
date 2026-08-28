/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // TODO: заменить на реальные фирменные цвета бренда.
        brand: {
          DEFAULT: '#111827',
          light: '#1f2937',
          accent: '#f59e0b',
        },
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
