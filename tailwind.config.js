/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: '#1E252B',
        'charcoal-light': '#2B343C',
        'crm-bg': '#EDF2F7',
        'crm-surface': '#FFFFFF',
        'crm-border': '#E2E8F0',
        'crm-border-light': '#EDF2F7',
        'crm-text': '#1E293B',
        'crm-muted': '#64748B',
        'crm-accent': '#1A7F55',
        'crm-accent-hover': '#146644',
        'crm-accent-soft': '#ECFDF3',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
