/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        narayan: {
          bg: '#080B14',
          bgSecondary: '#0D1220',
          surface: '#151C2E',
          surfaceSecondary: '#1B2539',
          border: '#263149',
          borderLight: '#324160',
          accent: '#647CFF',
          accentHover: '#5269E8',
          cyan: '#16C9E8',
          violet: '#9B72FF',
          success: '#18C995',
          warning: '#F5B942',
          critical: '#F05B72',
          text: '#F8FAFC',
          textSecondary: '#A8B4CC',
          textMuted: '#74829D',
        }
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'monospace']
      },
      boxShadow: {
        'glow-accent': '0 0 20px -3px rgba(100, 124, 255, 0.35)',
        'glow-cyan': '0 0 20px -3px rgba(22, 201, 232, 0.35)',
        'glow-critical': '0 0 20px -3px rgba(240, 91, 114, 0.35)',
        'glow-success': '0 0 20px -3px rgba(24, 201, 149, 0.35)',
        'card-dark': '0 4px 24px -2px rgba(0, 0, 0, 0.45)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(135deg, rgba(21, 28, 46, 0.8) 0%, rgba(13, 18, 32, 0.9) 100%)',
      }
    },
  },
  plugins: [],
}
