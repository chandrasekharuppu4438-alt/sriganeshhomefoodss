/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        chilli: {
          DEFAULT: '#8f1d14',
          dark: '#69120b',
          light: '#b4281b',
        },
        turmeric: {
          DEFAULT: '#e9a623',
          soft: '#fde9c4',
        },
        cream: {
          DEFAULT: '#fbf4e6',
          deep: '#f3e4c8',
        },
        leaf: '#2f5b34',
        espresso: '#26120d',
        cocoa: '#6b5348',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        telugu: ['"Tiro Telugu"', '"Noto Sans Telugu"', 'serif'],
      },
      boxShadow: {
        warm: '0 14px 34px -14px rgba(66, 24, 10, 0.24)',
        card: '0 8px 26px -10px rgba(42, 18, 12, 0.16)',
      },
    },
  },
  plugins: [],
};
