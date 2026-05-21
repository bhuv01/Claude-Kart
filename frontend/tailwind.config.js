/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          DEFAULT: '#0A0A0F',
          50: '#F4F4F6',
          100: '#E8E8EC',
          200: '#C5C5CF',
          300: '#9090A0',
          400: '#5C5C70',
          500: '#3A3A4A',
          600: '#252533',
          700: '#18181F',
          800: '#0F0F14',
          900: '#0A0A0F',
        },
        accent: {
          DEFAULT: '#FF5C35',
          light: '#FF7A5A',
          dark: '#CC4A2A',
        },
        jade: {
          DEFAULT: '#00C896',
          light: '#33D4AB',
          dark: '#00A07A',
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-in': 'slideIn 0.3s ease-out forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
