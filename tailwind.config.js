/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      colors: {
        marine: {
          navy: '#0B1220',
          teal: '#0F172A',
          brass: '#D97706',
          emerald: '#10B981',
          crimson: '#EF4444',
        },
      },
      animation: {
        'pulse-critical': 'pulseCritical 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pulseCritical: {
          '0%, 100%': {
            boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.45), inset 0 0 24px rgba(239, 68, 68, 0.12)',
            borderColor: 'rgba(239, 68, 68, 0.75)',
          },
          '50%': {
            boxShadow: '0 0 28px 2px rgba(239, 68, 68, 0.25), inset 0 0 36px rgba(239, 68, 68, 0.22)',
            borderColor: 'rgba(239, 68, 68, 0.35)',
          },
        },
      },
    },
  },
  plugins: [],
};
