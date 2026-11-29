/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#FFFFFF',
      cream: { 50: '#FBF9F6', 100: '#F6F2EB', 200: '#ECE6DB', 300: '#D9D1C2' },
      ink: { DEFAULT: '#15140F', soft: '#5E5A4F', faint: '#6B6456' },
      moss: { DEFAULT: '#556746', hover: '#3F4E34', light: '#A8B59A', wash: '#E3E6DD' },
      gold: { DEFAULT: '#7D6224', wash: '#F3ECD9' },
      danger: { DEFAULT: '#9F4937', wash: '#F5E4DF' },
      teal: { signal: '#5EEAD4', text: '#0A6E5A', wash: '#DDF7F1' },
    },
    fontFamily: {
      display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
      sans: ['Inter', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
    },
    extend: {
      keyframes: {
        pulseSignal: { '0%': { boxShadow: '0 0 0 0 rgba(94,234,212,0.7)' }, '70%': { boxShadow: '0 0 0 10px rgba(94,234,212,0)' }, '100%': { boxShadow: '0 0 0 0 rgba(94,234,212,0)' } },
        rowIn: { '0%': { backgroundColor: '#DDF7F1' }, '100%': { backgroundColor: 'transparent' } },
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'none' } },
      },
      animation: {
        signal: 'pulseSignal 1.6s ease-out 2',
        rowIn: 'rowIn 2.4s ease-out',
        fadeUp: 'fadeUp .35s ease-out both',
      },
    },
  },
  plugins: [],
}
