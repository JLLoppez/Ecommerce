/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // === 2026 VIVID PALETTE ===
        // Deep electric navy base
        void: {
          950: '#04060f',
          900: '#080d1e',
          800: '#0d1530',
          700: '#162045',
          600: '#1e2d5a',
          500: '#293d75',
        },
        // Electric violet accent
        volt: {
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#7c3aed',
          600: '#6d28d9',
        },
        // Vivid electric lime
        lime: {
          300: '#d9f99d',
          400: '#a3e635',
          500: '#84cc16',
          600: '#65a30d',
        },
        // Hot coral/rose
        coral: {
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
        // Electric cyan
        arc: {
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
        },
        // Warm white text
        snow: {
          50:  '#fafcff',
          100: '#f0f4ff',
          200: '#dce6ff',
          300: '#b8c8f0',
        },
      },
      fontFamily: {
        display: ['"Syne"', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Fira Code"', 'monospace'],
      },
      fontSize: {
        // Accessible minimum sizes
        'xs': ['0.8rem', { lineHeight: '1.5' }],
        'sm': ['0.9rem', { lineHeight: '1.6' }],
        'base': ['1rem', { lineHeight: '1.7' }],
      },
      spacing: {
        'touch': '44px', // minimum touch target
      },
      animation: {
        'fade-in':     'fadeIn 0.5s ease-out',
        'slide-up':    'slideUp 0.5s ease-out',
        'slide-right': 'slideRight 0.35s ease-out',
        'pulse-glow':  'pulseGlow 2s ease-in-out infinite',
        'shimmer':     'shimmer 1.8s linear infinite',
        'float':       'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:     { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp:    { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideRight: { '0%': { opacity: '0', transform: 'translateX(-20px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        pulseGlow:  { '0%,100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
        shimmer:    { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:      { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'glow-volt': '0 0 30px rgba(124,58,237,0.4)',
        'glow-lime': '0 0 30px rgba(163,230,53,0.35)',
        'glow-coral': '0 0 30px rgba(244,63,94,0.35)',
      },
    },
  },
  plugins: [],
};
