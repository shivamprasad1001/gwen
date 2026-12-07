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
          base:    '#FAF7F2',
          surface: '#F3ECE1',
          sidebar: '#F0E8DC',
          border:  'rgba(44, 40, 37, 0.12)',
          accent:  '#C17D4A',
          'message-usr': '#2C2825',
          'message-bot': '#FFFFFF',
          'accent-soft': 'rgba(193, 125, 74, 0.14)',
          'text-primary':   '#2C2825',
          'text-secondary': '#6B625B',
          'text-muted':     '#9B9188',
        }
      },
      fontFamily: {
        lora: ['Lora', 'Georgia', 'serif'],
        sans: ['"DM Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'sm': '10px',
        'md': '16px',
        'lg': '22px',
        'xl': '28px',
      },
      boxShadow: {
        'pro-soft': '0 4px 20px rgba(44, 40, 37, 0.06)',
        'pro-md': '0 10px 34px rgba(44, 40, 37, 0.10)',
      },
      animation: {
        'message-in': 'messageIn 380ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'step-in': 'stepIn 260ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'typing-bounce': 'typingBounce 1.4s infinite',
        'fade-in-up': 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        messageIn: {
          'from': { opacity: '0', transform: 'translateY(12px) scale(0.99)' },
          'to': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        stepIn: {
          'from': { opacity: '0', transform: 'translateX(-6px)' },
          'to': { opacity: '1', transform: 'translateX(0)' },
        },
        typingBounce: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-5px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(193, 125, 74, 0.35)' },
          '50%': { boxShadow: '0 0 0 10px rgba(193, 125, 74, 0)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
