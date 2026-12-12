/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        rescue: {
          abyss: '#070D19',
          command: '#0F1A2E',
          slate: '#F8FAFC',
          teal: '#00E5FF',
          cyan: '#0099FF',
          coral: '#FF3B30',
          orange: '#FF9500',
          emerald: '#10B981',
        },
        aegis: {
          bg: '#070D19',
          card: '#0F1A2E',
          accent: '#00E5FF',
          hover: '#0099FF',
          safe: '#10B981',
          warning: '#FF9500',
          danger: '#FF3B30',
          info: '#0099FF',
          text: '#E5E7EB',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(0, 229, 255, 0.2)',
        lightGlow: '0 10px 30px -10px rgba(0, 153, 255, 0.2)',
        dangerGlow: '0 0 24px rgba(255, 59, 48, 0.35)',
      },
      animation: {
        'gradient-x': 'gradientShift 10s ease infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'radar-spin': 'radarSpin 6s linear infinite',
        'pulse-ring': 'pulseRing 2s cubic-bezier(0.24, 0, 0.38, 1) infinite',
      },
      keyframes: {
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        radarSpin: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
