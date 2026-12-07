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
          base:     '#09090B',
          surface:  '#111113',
          elevated: '#18181B',
          sidebar:  '#09090B',
          border:   '#27272A',
          accent:   '#3B82F6',
          'accent-text': '#60A5FA',
          'message-usr': '#18181B',
          'message-bot': '#111113',
          'text-primary':   '#FAFAFA',
          'text-secondary': '#A1A1AA',
          'text-muted':     '#71717A',
          ok:    '#22C55E',
          error: '#EF4444',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
      },
      animation: {
        'message-in': 'messageIn 150ms ease-out forwards',
        'step-in': 'stepIn 150ms ease-out forwards',
        'typing-bounce': 'typingBounce 1.2s infinite',
      },
      keyframes: {
        messageIn: {
          'from': { opacity: '0', transform: 'translateY(4px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        stepIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        typingBounce: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-3px)' },
        },
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
