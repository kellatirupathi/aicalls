/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // App colors from design tokens
        'app-bg': '#f6f8fc',
        'sidebar-bg': '#f4f6fb',
        'card-bg': '#ffffff',
        'primary': '#2f67f6',
        'primary-hover': '#2457da',
        'soft-blue': '#dbe6ff',
        'muted-text': '#667085',
        'body-text': '#344054',
        'heading-text': '#101828',
        'card-border': '#e4e7ec',
        'selected-tab-border': '#2f67f6',
        'selected-tab-bg': '#f7faff',
        'success': '#16a34a',
        'warning': '#f59e0b',
        'danger': '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'page-title': ['44px', { lineHeight: '52px', fontWeight: '700' }],
        'section-title': ['28px', { lineHeight: '36px', fontWeight: '600' }],
        'card-title': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'label': ['14px', { lineHeight: '20px', fontWeight: '500' }],
        'helper': ['12px', { lineHeight: '16px', fontWeight: '400' }],
        'body': ['16px', { lineHeight: '24px', fontWeight: '400' }],
      },
      borderRadius: {
        '4xl': '20px',
        '3xl': '16px',
        '2xl': '12px',
        'xl': '10px',
        'lg': '8px',
        'md': '6px',
        'sm': '4px',
      },
      spacing: {
        '4.5': '18px',
        '18': '72px',
        '88': '22rem',
        '128': '32rem',
      },
      boxShadow: {
        'soft': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'medium': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'large': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
