/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        swiggy: {
          orange: '#FC8019',
          orangeDark: '#E26A0A',
          orangeLight: '#FFF3E8',
          cream: '#FFF9F4',
          charcoal: '#1C1E24',
          slate: '#535665',
          muted: '#7E808C',
          border: '#E9E9EB',
          green: '#1BA672',
          greenLight: '#E8F7F1',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px rgba(28, 30, 36, 0.06)',
        cardHover: '0 10px 28px rgba(252, 128, 25, 0.14)',
      },
    },
  },
  plugins: [],
};
