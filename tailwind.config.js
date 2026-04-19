/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#f4f4f0',
        'cream-soft': '#f8f7f3',
        'cream-deep': '#eceae3',
        charcoal: '#1a1d1f',
        'charcoal-soft': '#2b2f31',
        'teal-primary': '#00a18c',
        'teal-deep': '#007a6b',
      },
      borderRadius: {
        'xl-custom': '2rem',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(0, 0, 0, 0.06)',
        nav: '0 8px 32px rgba(0, 0, 0, 0.08)',
        card: '0 18px 55px rgba(17, 24, 39, 0.06)',
      },
    },
  },
}
