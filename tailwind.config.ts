import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#E85D04',
        'primary-dark': '#C44D03',
        secondary: '#FF71CE',
        accent: '#FFCE5C',
        teal: '#86CCCA',
        background: '#FFF8F0',
        'dark-surface': '#1A1A2E',
        'text-main': '#2D1B00',
        card: '#FFFFFF',
        muted: '#F5E6C8',
        'muted-foreground': '#8B7355',
        success: '#22C55E',
        danger: '#EF4444',
      },
      fontFamily: {
        display: ['"Righteous"', 'cursive'],
        body: ['"Poppins"', 'sans-serif'],
      },
      boxShadow: {
        retro: '4px 4px 0px 0px #2D1B00',
        'retro-sm': '2px 2px 0px 0px #2D1B00',
        'retro-orange': '4px 4px 0px 0px #E85D04',
        'retro-pink': '4px 4px 0px 0px #FF71CE',
        'retro-teal': '4px 4px 0px 0px #86CCCA',
        'retro-yellow': '4px 4px 0px 0px #FFCE5C',
        'retro-lg': '6px 6px 0px 0px #2D1B00',
      },
      borderRadius: {
        chunky: '16px',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'confetti-fall': {
          '0%': { transform: 'translateY(-100%) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '4px 4px 0px 0px #E85D04' },
          '50%': { boxShadow: '4px 4px 12px 2px #E85D04' },
        },
      },
      animation: {
        wiggle: 'wiggle 0.5s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite',
        'slide-up': 'slide-up 0.4s ease-out',
        'confetti-fall': 'confetti-fall 2s ease-out forwards',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
