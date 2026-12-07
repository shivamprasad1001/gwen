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
          base:            '#09090B',
          surface:         '#111113',
          elevated:        '#18181B',
          sidebar:         '#09090B',
          border:          'rgba(255, 255, 255, 0.08)',
          'border-strong': 'rgba(255, 255, 255, 0.14)',
          accent:          '#3B82F6',
          'accent-text':   '#60A5FA',
          'message-usr':   '#111113',
          'message-bot':   '#09090B',
          'text-primary':   '#FAFAFA',
          'text-secondary': '#A1A1AA',
          'text-muted':     '#94949B',
          ok:    '#22C55E',
          warn:  '#F59E0B',
          error: '#EF4444',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'xs':   ['12px', { lineHeight: '1.4' }],
        'sm':   ['13px', { lineHeight: '1.5' }],
        'base': ['14px', { lineHeight: '1.55' }],
        'md':   ['16px', { lineHeight: '1.45', letterSpacing: '-0.01em' }],
        'lg':   ['20px', { lineHeight: '1.3',  letterSpacing: '-0.015em' }],
        'xl':   ['28px', { lineHeight: '1.2',  letterSpacing: '-0.02em' }],
      },
      borderRadius: {
        'sm': '6px',
        'md': '6px',
        'lg': '8px',
      },
      animation: {
        'message-in': 'messageIn 150ms ease-out forwards',
        'step-in': 'stepIn 150ms ease-out forwards',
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
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
