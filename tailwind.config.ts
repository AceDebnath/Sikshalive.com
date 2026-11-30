import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          indigo: '#1E1B4B',
          saffron: '#D97706',
          teams: '#4F46E5',
          hybrid: '#0F766E',
          pass: '#15803D',
          canvas: '#F8FAFC',
          surface: '#FFFFFF',
          border: '#E2E8F0'
        }
      }
    }
  },
  plugins: []
};

export default config;
