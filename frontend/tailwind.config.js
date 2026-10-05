/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pro: {
          base:    '#000000',
          surface: '#1C1C1E',
          sidebar: '#0A0A0A',
          border:  'rgba(255, 255, 255, 0.1)',
          accent:  '#0A84FF',
          'message-usr': '#0A84FF',
          'message-bot': '#1E1E20',
          'accent-soft': 'rgba(10, 132, 255, 0.15)',
          'text-primary':   '#F5F5F7',
          'text-secondary': '#86868B',
          'text-muted':     '#55555A',
        }
      },
      fontFamily: {
        lora: ['Inter', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'sm': '10px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
      },
      boxShadow: {
        'pro-soft': '0 8px 32px rgba(0, 0, 0, 0.4)',
        'pro-md': '0 16px 48px rgba(0, 0, 0, 0.6)',
      },
      animation: {
        'message-in': 'messageIn 400ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'typing-bounce': 'typingBounce 1.4s infinite',
        'blob': 'blob 10s infinite alternate',
        'fade-in-up': 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        messageIn: {
          'from': { opacity: '0', transform: 'translateY(15px) scale(0.98)' },
          'to': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        typingBounce: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-6px)' },
        },
        blob: {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(40px, -60px) scale(1.05)' },
          '66%': { transform: 'translate(-30px, 30px) scale(0.95)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1', filter: 'drop-shadow(0 0 15px rgba(10,132,255,0.4))' },
          '50%': { opacity: '0.8', filter: 'drop-shadow(0 0 30px rgba(10,132,255,0.8))' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
