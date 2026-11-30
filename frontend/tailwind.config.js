/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--background)',
        sheet: 'var(--surface)',
        ink: 'var(--foreground)',
        secondary: 'var(--secondary)',
        muted: 'var(--muted)',
        rule: 'var(--border)',
        control: 'var(--control)',
        forest: 'var(--primary)',
        danger: 'var(--danger)',
        success: 'var(--success)',
        warning: 'var(--warning)',
      },
      borderRadius: { control: 'var(--radius)' },
      boxShadow: { notice: 'var(--depth-notice)' },
      fontFamily: {
        sans: ['var(--font-body)'],
        mono: ['var(--font-data)'],
      },
    },
  },
}
