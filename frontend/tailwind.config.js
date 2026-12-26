/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: '#FAFAFA',
        surface: '#FFFFFF',
        recessed: '#F4F4F5',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(17, 24, 39, 0.04), 0 1px 1px rgba(17, 24, 39, 0.02)',
        elevated: '0 8px 30px rgba(17, 24, 39, 0.06), 0 1px 3px rgba(17, 24, 39, 0.04)',
      },
    },
  },
  plugins: [],
};
