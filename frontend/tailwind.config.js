/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#F6339A', // ярко-розовый — основной фирменный цвет
          dark: '#C41574', // тёмно-розовый — hover/pressed состояния
          light: '#FFE4F1', // светло-розовый — фоны страниц/блоков
          accent: '#22C55E', // ярко-зелёный — акцентный цвет (кнопки, активные состояния)
          accentDark: '#15803D',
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
