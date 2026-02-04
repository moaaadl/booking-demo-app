/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './components/**/*.{js,ts,tsx}', './app/**/*.{js,jsx,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Bellacure brand colors based on the web design
        "primary": "#9d28e6",
        "secondary": "#8CC63F",
        "background-light": "#f7f6f8",
        "background-dark": "#1b1121",
        "card-light": "#ffffff",
        "card-dark": "#2d2433",
        "text-main-light": "#160e1b",
        "text-main-dark": "#f5f3f7",
        "text-sub-light": "#7b4e97",
        "text-sub-dark": "#d1bfe0",
        primary_old: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6', // Main purple
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        accent: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6', // Main teal/turquoise
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
      },
      fontFamily: {
        // You can add custom fonts here
      },
    },
  },
  plugins: [],
};
