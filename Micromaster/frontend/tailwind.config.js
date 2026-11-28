const withVar = (cssVar) => ({ opacityValue }) => {
  if (opacityValue === undefined || String(opacityValue).includes('var(')) {
    return `var(${cssVar})`;
  }
  const pct = Math.round(Number(opacityValue) * 100);
  if (!Number.isNaN(pct)) {
    return `color-mix(in srgb, var(${cssVar}) ${pct}%, transparent)`;
  }
  return `var(${cssVar})`;
};

module.exports = {
  darkMode: 'class',
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: withVar('--mm-bg'),
        cream: withVar('--mm-bg'),
        surface: withVar('--mm-surface'),
        surfaceMuted: withVar('--mm-surface-hover'),
        borderWarm: withVar('--mm-border'),
        'mm-bg': withVar('--mm-bg'),
        'mm-surface': withVar('--mm-surface'),
        'mm-surface-hover': withVar('--mm-surface-hover'),
        'mm-border': withVar('--mm-border'),
        'mm-border-hover': withVar('--mm-border-hover'),
        'mm-primary': withVar('--mm-primary'),
        'mm-primary-hover': withVar('--mm-primary-hover'),
        'mm-primary-soft': withVar('--mm-primary-soft'),
        'mm-primary-border': withVar('--mm-primary-border'),
        'mm-primary-light': withVar('--mm-primary-light'),
        'mm-sidebar-top': withVar('--mm-sidebar-top'),
        'mm-sidebar-mid': withVar('--mm-sidebar-mid'),
        'mm-sidebar-bot': withVar('--mm-sidebar-bot'),
        'mm-dark-surface': withVar('--mm-dark-surface'),
        'mm-text': withVar('--mm-text'),
        'mm-text-secondary': withVar('--mm-text-secondary'),
        'mm-text-muted': withVar('--mm-text-muted'),
        plum: {
          50: '#FDF4FB',
          100: '#F9E6F5',
          200: '#F2C6E8',
          500: '#A8328E',
          600: '#92277B',
          700: '#781E64',
          800: '#5E164E',
          900: '#451039',
        },
        petroleum: {
          950: '#042E2A',
          900: '#0B3835',
          800: '#154341',
          700: '#254E4E',
          600: '#3A5A5C',
        },
        slate: {
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'Monaco', 'monospace'],
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};
