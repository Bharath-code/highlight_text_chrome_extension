/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './extension/popup/**/*.{svelte,ts,html}',
    './extension/options/**/*.{svelte,ts,html}',
  ],
  theme: {
    extend: {
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem'
      },
      boxShadow: {
        soft: '0 8px 30px rgba(0,0,0,.08)'
      },
      colors: {
        brand: {
          500: '#5b7ae6',
          600: '#466fe5',
          700: '#385aca'
        }
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif']
      }
    }
  },
  darkMode: 'media',
  plugins: []
};