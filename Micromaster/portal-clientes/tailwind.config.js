module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F4F1EA',
        surface: '#FAF8F4',
        surfaceMuted: '#EFECE4',
        borderWarm: '#E4DFD5',
        borderStrong: '#D2CBBF',
        plum: {
          50: '#FDF4FB',
          100: '#F9E6F5',
          200: '#F2C6E8',
          500: '#A8328E',
          600: '#92277B',
          700: '#781E64',
        },
        petroleum: {
          950: '#042E2A',
          800: '#154341',
          600: '#3A5A5C',
        },
        ink: {
          900: '#172322',
          700: '#354847',
          500: '#5F716F',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
