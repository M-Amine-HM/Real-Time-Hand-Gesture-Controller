/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        bg: '#0a0a0f',
        card: '#13131a',
        accent: '#2B97C7',
        'accent-glow': 'rgba(43,151,199,0.3)',
      }
    },
  },
  plugins: [],
}
