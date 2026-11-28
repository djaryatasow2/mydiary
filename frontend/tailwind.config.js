const tokens = [
  'background', 'on-background', 'surface', 'on-surface', 'on-surface-variant',
  'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high',
  'surface-variant', 'outline', 'outline-variant',
  'primary', 'on-primary', 'primary-container', 'on-primary-container',
  'secondary', 'on-secondary', 'secondary-container', 'on-secondary-container',
  'tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container',
  'error', 'error-container', 'on-error-container',
  'blush-tint', 'lavender-tint', 'cream-paper', 'success',
];

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(tokens.map((t) => [t, `var(--${t})`])),
      fontFamily: {
        display: ['Caveat', 'cursive'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
        arabic: ['Amiri Quran', 'Amiri', 'serif'],
      },
      borderRadius: { sm: '8px', DEFAULT: '12px', md: '16px', lg: '20px', xl: '28px' },
      boxShadow: {
        soft: '0 2px 10px rgba(140, 74, 96, 0.10)',
        lift: '0 6px 20px rgba(140, 74, 96, 0.16)',
      },
    },
  },
  plugins: [],
};
