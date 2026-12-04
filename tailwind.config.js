/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c1614',
        canvas: '#f4efe8',
        wine: {
          DEFAULT: '#7a2840',
          dark: '#581c2e',
          soft: '#f8eef1',
        },
        gold: {
          DEFAULT: '#9a7844',
          soft: '#f3ead7',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 18px 50px -28px rgba(48, 24, 20, 0.45)',
      },
    },
  },
  plugins: [],
};
