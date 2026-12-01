/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Kootu theme – colours and fonts from the Stitch design
      colors: {
        primary: '#004331',
        'primary-container': '#0d5c46',
        'on-primary-container': '#8cd2b6',
        mint: '#aaf1d4',
        secondary: '#006a68',
        'secondary-container': '#91f0ed',
        surface: '#f7faf6',
        'surface-low': '#f2f4f1',
        'surface-container': '#ecefeb',
        'surface-high': '#e6e9e5',
        'on-surface': '#191c1a',
        'on-surface-variant': '#3f4944',
        outline: '#6f7974',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
      },
      fontFamily: {
        head: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
