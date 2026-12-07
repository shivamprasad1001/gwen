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
          base:    '#09090B',
          surface: '#111116',
          elevated:'#181820',
          sidebar: '#0C0C10',
          border:  'rgba(255, 255, 255, 0.08)',
          accent:  '#6366F1',
          cyan:    '#22D3EE',
          'message-usr': '#6366F1',
          'message-bot': '#13131A',
          'accent-soft': 'rgba(99, 102, 241, 0.14)',
          'text-primary':   '#F4F4F5',
          'text-secondary': '#A1A1AA',
          'text-muted':     '#71717A',
        }
      },
      fontFamily: {
        lora: ['Inter', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'sm': '10px',
        'md': '14px',
        'lg': '20px',
        'xl': '26px',
      },
      boxShadow: {
        'pro-soft': '0 4px 24px rgba(0, 0, 0, 0.45)',
        'pro-md': '0 14px 44px rgba(0, 0, 0, 0.65)',
        'glow-indigo': '0 0 24px rgba(99, 102, 241, 0.25)',
        'glow-cyan': '0 0 24px rgba(34, 211, 238, 0.20)',
      },
      animation: {
        'message-in': 'messageIn 360ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'step-in': 'stepIn 240ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'typing-bounce': 'typingBounce 1.4s infinite',
        'fade-in-up': 'fadeInUp 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        messageIn: {
          'from': { opacity: '0', transform: 'translateY(10px) scale(0.99)' },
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
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34, 211, 238, 0.35)' },
          '50%': { boxShadow: '0 0 24px 4px rgba(99, 102, 241, 0.25)' },
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
