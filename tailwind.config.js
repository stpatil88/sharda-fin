/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f3f6fb',
          100: '#e4ebf5',
          200: '#c5d4e9',
          300: '#97b2d6',
          400: '#5f87bb',
          500: '#3a679f',
          600: '#1f4e85',
          700: '#183e6b',
          800: '#143254',
          900: '#0b2447',
        },
        accent: '#e5b844',
        secondary: {
          50: '#fbf8f1',
          100: '#f5eedc',
          200: '#eadbb5',
          300: '#dcc385',
          400: '#c9a653',
          500: '#b08a34',
          600: '#8f6d26',
          700: '#745721',
          800: '#5c451e',
          900: '#4a381b',
        },
        financial: {
          green: '#047857',
          red: '#b91c1c',
          gold: '#8f6d26',
          silver: '#6b7280',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
