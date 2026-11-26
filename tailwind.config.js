/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#09090B',
        surface: '#121216',
        'surface-2': '#1A1A22',
        'surface-3': '#22222E',
        cyan: {
          neon: '#00F0FF',
          dim: '#00C4D4',
        },
        crimson: {
          neon: '#FF0055',
          dim: '#CC0044',
        },
        purple: {
          neon: '#BF00FF',
          dim: '#9900CC',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'grid-cyan': `linear-gradient(rgba(0,240,255,0.06) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(0,240,255,0.06) 1px, transparent 1px)`,
        'hero-radial': 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,240,255,0.08) 0%, transparent 70%)',
      },
      backgroundSize: {
        grid: '48px 48px',
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0,240,255,0.4), 0 0 60px rgba(0,240,255,0.15)',
        'neon-crimson': '0 0 20px rgba(255,0,85,0.4), 0 0 60px rgba(255,0,85,0.15)',
        'neon-purple': '0 0 20px rgba(191,0,255,0.4), 0 0 60px rgba(191,0,255,0.15)',
        'card-3d': '0 25px 60px rgba(0,0,0,0.6), 0 10px 20px rgba(0,0,0,0.4)',
        'glass': 'inset 0 1px 0 rgba(255,255,255,0.08), 0 1px 3px rgba(0,0,0,0.5)',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'rgb-shift': {
          '0%': { filter: 'hue-rotate(0deg)' },
          '100%': { filter: 'hue-rotate(360deg)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        'rgb-shift': 'rgb-shift 4s linear infinite',
        scanline: 'scanline 8s linear infinite',
      },
    },
  },
  plugins: [],
}
