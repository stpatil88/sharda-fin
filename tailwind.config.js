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
          50: '#ecfdf5',
          100: '#d5faea',
          200: '#a7f3d4',
          300: '#6aedb8',
          400: '#02e389',
          500: '#05a866',
          600: '#047347',
          700: '#035c39',
          800: '#222222',
          900: '#141414',
        },
        accent: '#02e389',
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
