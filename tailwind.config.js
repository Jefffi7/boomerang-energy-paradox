/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Luckiest Guy"', '"Lilita One"', 'ui-rounded', 'system-ui'],
        tech: ['Fredoka', 'ui-rounded', 'system-ui'],
        sans: ['Fredoka', 'ui-rounded', 'system-ui'],
        mono: ['Fredoka', 'ui-rounded', 'system-ui'],
      },
      colors: {
        lab: { 950: '#03110e', 900: '#061a16', 850: '#0a231e', 800: '#0e2e27', 700: '#154036' },
        jungle: { leaf: '#4fbf6a', moss: '#2f7d4a', deep: '#123b2c', gold: '#ffcc4d', amber: '#ff9f2e', flower: '#e8559a' },
        cyan: { glow: '#22e6ff' },
        energy: {
          light: '#ffd84d',
          electrical: '#22e6ff',
          mechanical: '#a78bfa',
          thermal: '#ff7a3d',
          chemical: '#4ade80',
          sound: '#f472b6',
        },
      },
      boxShadow: {
        glow: '0 0 24px rgba(34,230,255,0.35)',
        'glow-lg': '0 0 48px rgba(34,230,255,0.45)',
        'glow-green': '0 0 28px rgba(74,222,128,0.45)',
        'glow-orange': '0 0 28px rgba(255,122,61,0.45)',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0) rotate(var(--r, 0deg))' },
          '50%': { transform: 'translateY(-18px) rotate(calc(var(--r, 0deg) + 25deg))' },
        },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        spinSlow: { to: { transform: 'rotate(360deg)' } },
        dash: { to: { strokeDashoffset: '-40' } },
        sway: { '0%,100%': { transform: 'rotate(-2deg)' }, '50%': { transform: 'rotate(2deg)' } },
        shaft: { '0%,100%': { opacity: '0.35' }, '50%': { opacity: '0.7' } },
        pulseRing: { '0%': { transform: 'scale(0.6)', opacity: '0.9' }, '100%': { transform: 'scale(1.8)', opacity: '0' } },
      },
      animation: {
        bob: 'bob 7s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        'spin-slow': 'spinSlow 6s linear infinite',
        'spin-fast': 'spinSlow 1.2s linear infinite',
        dash: 'dash 1s linear infinite',
        'pulse-ring': 'pulseRing 1.6s ease-out infinite',
        sway: 'sway 7s ease-in-out infinite',
        shaft: 'shaft 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
