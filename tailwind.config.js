/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7f2',
          100: '#dceee2',
          200: '#bbdcc6',
          300: '#8ec4a3',
          400: '#5ea57c',
          500: '#3d8a5f',
          600: '#2d6e4b',
          700: '#1a4d2e',
          800: '#163d26',
          900: '#12321f',
          950: '#0a1c12'
        },
        cream: {
          50: '#fdfcf9',
          100: '#f8f6f0',
          200: '#f0ebe0',
          300: '#e5ddcf'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
      },
      boxShadow: {
        soft: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)',
        card: '0 2px 8px rgba(0,0,0,0.06)'
      }
    }
  },
  plugins: []
};
