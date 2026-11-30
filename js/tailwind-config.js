/**
 * School MAX — Configuración compartida de Tailwind CSS e inicialización temprana de tema
 * @type {import('tailwindcss').Config}
 */
(function () {
  try {
    const saved = localStorage.getItem('schoolmax_theme_v1');
    const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (_err) {
    // Ignorar si localStorage no está disponible
  }
})();

globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'verde-institucional': '#005555',
        'verde-oscuro': '#004444',
        'verde-profundo': '#003333',
        'verde-suave': '#66AAAA',
        'verde-claro': '#CCEEEE',
        'azul-logo': '#083B68',
        'azul-oscuro': '#062D4E',
        'azul-suave': '#CCE2EF',
        'dorado-logo': '#E3A140',
        'dorado-oscuro': '#C0843A',
        'dorado-claro': '#FAE1A3',
        'primary': 'rgb(var(--sm-primary) / <alpha-value>)',
        'on-primary': 'rgb(var(--sm-on-primary) / <alpha-value>)',
        'primary-container': 'rgb(var(--sm-primary-container) / <alpha-value>)',
        'on-primary-container': 'rgb(var(--sm-on-primary-container) / <alpha-value>)',
        'secondary': 'rgb(var(--sm-secondary) / <alpha-value>)',
        'on-secondary': 'rgb(var(--sm-on-secondary) / <alpha-value>)',
        'secondary-container': 'rgb(var(--sm-secondary-container) / <alpha-value>)',
        'on-secondary-container': 'rgb(var(--sm-on-secondary-container) / <alpha-value>)',
        'tertiary': 'rgb(var(--sm-tertiary) / <alpha-value>)',
        'on-tertiary': 'rgb(var(--sm-on-tertiary) / <alpha-value>)',
        'tertiary-container': 'rgb(var(--sm-tertiary-container) / <alpha-value>)',
        'on-tertiary-container': 'rgb(var(--sm-on-tertiary-container) / <alpha-value>)',
        'background': 'rgb(var(--sm-background) / <alpha-value>)',
        'on-background': 'rgb(var(--sm-on-background) / <alpha-value>)',
        'surface': 'rgb(var(--sm-surface) / <alpha-value>)',
        'surface-container-lowest': 'rgb(var(--sm-surface-lowest) / <alpha-value>)',
        'surface-container-low': 'rgb(var(--sm-surface-low) / <alpha-value>)',
        'surface-container': 'rgb(var(--sm-surface-container) / <alpha-value>)',
        'surface-container-high': 'rgb(var(--sm-surface-high) / <alpha-value>)',
        'surface-container-highest': 'rgb(var(--sm-surface-highest) / <alpha-value>)',
        'on-surface': 'rgb(var(--sm-on-surface) / <alpha-value>)',
        'on-surface-variant': 'rgb(var(--sm-on-surface-variant) / <alpha-value>)',
        'outline': 'rgb(var(--sm-outline) / <alpha-value>)',
        'outline-variant': 'rgb(var(--sm-outline-variant) / <alpha-value>)',
        'error': 'rgb(var(--sm-error) / <alpha-value>)',
        'on-error': 'rgb(var(--sm-on-error) / <alpha-value>)',
        'error-container': 'rgb(var(--sm-error-container) / <alpha-value>)',
        'on-error-container': 'rgb(var(--sm-on-error-container) / <alpha-value>)',
        'success': 'rgb(var(--sm-success) / <alpha-value>)',
        'on-success': 'rgb(var(--sm-on-success) / <alpha-value>)',
        'success-container': 'rgb(var(--sm-success-container) / <alpha-value>)',
        'on-success-container': 'rgb(var(--sm-on-success-container) / <alpha-value>)',
        'warning': 'rgb(var(--sm-warning) / <alpha-value>)',
        'on-warning': 'rgb(var(--sm-on-warning) / <alpha-value>)',
        'warning-container': 'rgb(var(--sm-warning-container) / <alpha-value>)',
        'on-warning-container': 'rgb(var(--sm-on-warning-container) / <alpha-value>)',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '48px',
        'page-margin': '24px',
      },
      fontFamily: {
        'display': ['"Montserrat"', 'sans-serif'],
        'headline': ['"Montserrat"', 'sans-serif'],
        'title': ['"Inter"', 'sans-serif'],
        'body': ['"Inter"', 'sans-serif'],
        'label': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'title-lg': ['18px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '220ms',
        'surface-exit': '150ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
