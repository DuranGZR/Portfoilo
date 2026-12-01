import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0E0E0E',
        secondary: '#232323',
        tertiary: '#636363',
        accent: {
          cyan: '#CDCDCD',
          blue: '#636363',
          purple: '#232323',
        },
        text: {
          primary: '#CDCDCD',
          secondary: '#CDCDCD',
          muted: '#636363',
        },
        glass: {
          bg: 'rgba(35, 35, 35, 0.5)',
          border: 'rgba(99, 99, 99, 0.3)',
          hover: 'rgba(99, 99, 99, 0.18)',
        },
      },
      fontFamily: {
        heading: ['var(--font-space-grotesk)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      backdropBlur: {
        glass: '10px',
      },
      animation: {
        'glow-pulse': 'glow 2s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(205, 205, 205, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(205, 205, 205, 0.35)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
